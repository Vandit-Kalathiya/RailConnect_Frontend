/**
 * Enterprise STOMP over WebSocket & SockJS Client
 *
 * Responsibilities:
 * - SockJS transport fallback for proxy/firewall traversal, plus native WebSocket
 * - Fresh JWT on EVERY connect attempt (token rotation survives reconnects)
 * - Proactive refresh of expired access tokens prior to handshake
 * - Subscription registry that survives reconnects and replays automatically
 * - Exponential backoff with jitter, and terminal handling of auth failures
 * - Heartbeat monitoring for dead-connection detection
 */

import { Client } from '@stomp/stompjs';
import { ENV_CONFIG } from '../../config/env.config.js';
import { tokenManager } from '../http/tokenManager.js';

let sockJsPromise = null;
const loadSockJS = () => {
  if (!sockJsPromise) {
    sockJsPromise = import('sockjs-client').then((m) => m.default || m);
  }
  return sockJsPromise;
};

/** Backoff schedule (ms). Jitter is applied on top so reconnects do not synchronize. */
const BACKOFF_SCHEDULE_MS = [1000, 2000, 5000, 10000, 20000, 30000];

class RailConnectWebSocketService {
  constructor() {
    this.client = null;
    this.subscriptions = new Map();   // subId -> { destination, callback, headers }
    this.stompSubscriptions = new Map(); // subId -> active STOMP subscription
    this.connectionListeners = new Set();
    this.errorListeners = new Set();
    this._isConnected = false;
    this._connecting = false;
    this._reconnectAttempts = 0;
    this._authFailureCount = 0;

    // React to token refreshes across the app: update active client headers or reconnect
    tokenManager.onTokenRefreshed((newToken) => {
      console.log('>> [WS] Access token refreshed, updating STOMP client credentials');
      if (this.client && this._isConnected) {
        this.client.connectHeaders = {
          Authorization: `Bearer ${newToken}`,
          token: newToken,
          'X-Auth-Token': newToken
        };
      } else if (!this._connecting && tokenManager.hasTokens()) {
        this.connect(newToken, null, { force: true });
      }
    });
  }

  /**
   * Connect (or reconnect) to the STOMP broker.
   *
   * Safe to call repeatedly: an active client is reused, and the token is re-read from the
   * token manager on every fresh connection attempt so a rotated JWT is picked up.
   *
   * @param {string} [customToken] - optional explicit JWT override
   * @param {() => void} [onConnected] - invoked once this connection is established
   * @param {{ force?: boolean }} [opts] - force tears down an existing client first
   */
  async connect(customToken, onConnected, opts = {}) {
    if (!ENV_CONFIG.USE_LIVE_BACKEND) {
      return;
    }

    if (opts.force && this.client) {
      this._teardownClient();
    }

    // Already live – just notify the caller.
    if (this.client && this.client.active) {
      if (this._isConnected && onConnected) onConnected();
      return;
    }

    // Guard against concurrent connect() calls racing to build a second client.
    if (this._connecting) {
      return;
    }

    // Proactively get a valid, non-expired access token if tokens exist in storage
    let token = customToken;
    if (!token && tokenManager.hasTokens()) {
      try {
        token = await tokenManager.getValidAccessToken();
      } catch (err) {
        console.warn('[WS] Failed to proactively refresh token:', err);
        token = tokenManager.getAccessToken();
      }
    } else if (!token) {
      token = tokenManager.getAccessToken();
    }

    // No usable token means an unauthenticated session, which cannot subscribe to
    // /user/queue/*. Skip the socket entirely rather than opening a connection that can
    // never receive private notifications.
    if (!token || token.startsWith('mock_')) {
      return;
    }

    this._connecting = true;
    try {
      const SockJS = await loadSockJS();

      this.client = new Client({
        // The factory runs on every (re)connect attempt, so it must read the CURRENT token
        // rather than closing over a value captured at construction time.
        webSocketFactory: () => {
          const currentToken = tokenManager.getAccessToken() || token;
          return new SockJS(`${ENV_CONFIG.WS_SOCKJS_URL}?token=${encodeURIComponent(currentToken)}`);
        },

        // Also refreshed per attempt by the beforeConnect hook below.
        connectHeaders: {
          Authorization: `Bearer ${token}`,
          token,
          'X-Auth-Token': token
        },

        beforeConnect: async () => {
          // Re-read the token immediately before each CONNECT frame is sent.
          // If the token is expired, refresh it first!
          let freshToken = tokenManager.getAccessToken();
          if (tokenManager.isAccessTokenExpired()) {
            try {
              freshToken = await tokenManager.getValidAccessToken();
            } catch {
              // fallback to current
            }
          }

          if (!freshToken || freshToken.startsWith('mock_')) {
            this.client?.deactivate();
            return;
          }
          this.client.connectHeaders = {
            Authorization: `Bearer ${freshToken}`,
            token: freshToken,
            'X-Auth-Token': freshToken
          };
        },

        debug: (msg) => {
          if (ENV_CONFIG.ENABLE_REQUEST_LOGGING) {
            console.debug('[WS DEBUG]', msg);
          }
        },

        // Disable stompjs's fixed-delay reconnect; we drive backoff ourselves in onWebSocketClose
        // so we can apply jitter and escalate on repeated auth failures.
        reconnectDelay: 0,
        heartbeatIncoming: ENV_CONFIG.WS_HEARTBEAT_INCOMING_MS,
        heartbeatOutgoing: ENV_CONFIG.WS_HEARTBEAT_OUTGOING_MS,

        onConnect: () => {
          this._isConnected = true;
          this._connecting = false;
          this._reconnectAttempts = 0;
          this._authFailureCount = 0;
          console.log('>> [WS] Connected to RailConnect STOMP Broker');

          // Replay every registered subscription. Subscriptions requested while the socket was
          // down are registered locally and activated here, so no notification channel is ever
          // silently lost across a reconnect.
          this._activateAllSubscriptions();

          if (onConnected) onConnected();
          this.connectionListeners.forEach((cb) => {
            try {
              cb(true);
            } catch (e) {
              console.error('[WS] connection listener failed:', e);
            }
          });
        },

        onStompError: (frame) => {
          this._connecting = false;
          const message = frame.headers?.['message'] || '';
          const errorCode = frame.headers?.['x-error-code'] || '';

          console.error('>> [WS ERROR] Broker reported error:', message, frame.body);

          // A rejected CONNECT frame means the credential is bad.
          // Try to refresh token and reconnect once.
          if (/unauthor|forbidden|token|expired/i.test(`${message} ${errorCode}`)) {
            this._authFailureCount += 1;
            if (this._authFailureCount <= 2 && tokenManager.getRefreshToken()) {
              console.warn('[WS] STOMP token authentication failure, attempting refresh...');
              tokenManager.refreshTokens()
                .then((freshToken) => {
                  if (freshToken) {
                    this.connect(freshToken, null, { force: true });
                  }
                })
                .catch(() => {
                  if (this._authFailureCount >= 3) {
                    this.client?.deactivate();
                  }
                });
              return;
            }
            if (this._authFailureCount >= 3) {
              console.warn('[WS] Repeated authentication failures – halting reconnect attempts.');
              this.client?.deactivate();
            }
          }

          this.errorListeners.forEach((cb) => {
            try {
              cb(frame);
            } catch (e) {
              console.error('[WS] error listener failed:', e);
            }
          });
        },

        onWebSocketClose: () => {
          const wasConnected = this._isConnected;
          this._isConnected = false;
          this._connecting = false;

          // Active STOMP handles are dead; clear them so replay does not double-subscribe.
          this.stompSubscriptions.clear();

          if (wasConnected) {
            console.info('[WS] Connection closed. Reconnecting in background...');
          }

          this.connectionListeners.forEach((cb) => {
            try {
              cb(false);
            } catch (e) {
              console.error('[WS] connection listener failed:', e);
            }
          });

          this._scheduleReconnect();
        }
      });

      this.client.activate();
    } catch (err) {
      this._connecting = false;
      console.warn('>> [WS ERROR] Failed to initialize WebSocket client:', err);
      this._scheduleReconnect();
    }
  }

  /**
   * Reconnect with exponential backoff + jitter.
   */
  _scheduleReconnect() {
    if (!this.client || !this.client.active) return;
    if (!tokenManager.getAccessToken()) return;

    const base = BACKOFF_SCHEDULE_MS[Math.min(this._reconnectAttempts, BACKOFF_SCHEDULE_MS.length - 1)];
    const jitter = Math.floor(Math.random() * 1000);
    this._reconnectAttempts += 1;

    setTimeout(() => {
      if (this._isConnected || !this.client || !this.client.active) return;
      this.connect();
    }, base + jitter);
  }

  /** Subscribe every registered destination on the current live connection. */
  _activateAllSubscriptions() {
    this.subscriptions.forEach((entry, subId) => {
      this._subscribeOnBroker(subId, entry);
    });
  }

  _subscribeOnBroker(subId, entry) {
    if (!this.client || !this.client.connected) return;
    if (this.stompSubscriptions.has(subId)) return;

    try {
      const stompSub = this.client.subscribe(
        entry.destination,
        (message) => {
          let parsed;
          try {
            parsed = JSON.parse(message.body);
          } catch {
            parsed = message.body;
          }
          try {
            entry.callback(parsed);
          } catch (e) {
            console.error(`[WS] Subscriber callback failed for ${entry.destination}:`, e);
          }
        },
        entry.headers
      );
      this.stompSubscriptions.set(subId, stompSub);
    } catch (err) {
      console.warn(`[WS] Failed to subscribe to ${entry.destination}:`, err);
    }
  }

  /**
   * Register a subscription. Survives reconnects and is replayed automatically.
   */
  subscribe(destination, callback, headers = undefined) {
    const subId = `${destination}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const entry = { destination, callback, headers };
    this.subscriptions.set(subId, entry);

    if (this._isConnected && this.client?.connected) {
      this._subscribeOnBroker(subId, entry);
    } else {
      this.connect();
    }

    return subId;
  }

  /**
   * Remove a subscription. Safe to call for an id that was never activated.
   */
  unsubscribe(subId) {
    if (!subId) return;
    const active = this.stompSubscriptions.get(subId);
    if (active) {
      try {
        active.unsubscribe();
      } catch (err) {
        console.warn('[WS] Error unsubscribing:', err);
      }
      this.stompSubscriptions.delete(subId);
    }
    this.subscriptions.delete(subId);
  }

  onConnectionChange(callback) {
    this.connectionListeners.add(callback);
    try {
      callback(this._isConnected);
    } catch (e) {
      console.error('[WS] connection listener failed:', e);
    }
    return () => this.connectionListeners.delete(callback);
  }

  onError(callback) {
    this.errorListeners.add(callback);
    return () => this.errorListeners.delete(callback);
  }

  get isConnected() {
    return this._isConnected && Boolean(this.client?.connected);
  }

  _teardownClient() {
    if (!this.client) return;
    try {
      this.stompSubscriptions.forEach((sub) => {
        try {
          sub.unsubscribe();
        } catch {
          /* already dead */
        }
      });
      this.stompSubscriptions.clear();
      this.client.deactivate();
    } catch (e) {
      console.warn('[WS] Error tearing down client:', e);
    }
    this.client = null;
    this._isConnected = false;
    this._connecting = false;
  }

  disconnect() {
    this._teardownClient();
    this.subscriptions.clear();
    this._reconnectAttempts = 0;
    this._authFailureCount = 0;
    console.log('>> [WS] STOMP Client Disconnected');
  }
}

export const wsService = new RailConnectWebSocketService();
export default wsService;
