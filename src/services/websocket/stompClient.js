/**
 * Enterprise STOMP over WebSocket & SockJS Client
 * Features:
 * - SockJS transport fallback for robust firewall/proxy traversal
 * - Native STOMP JWT authentication headers
 * - Bi-directional heartbeat monitoring (10s)
 * - Exponential reconnection backoff
 * - Map-based subscription registry & cleanup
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

class RailConnectWebSocketService {
  constructor() {
    this.client = null;
    this.subscriptions = new Map();
    this.connectionListeners = new Set();
    this.errorListeners = new Set();
    this._isConnected = false;
  }

  /**
   * Connect to the WebSocket STOMP Broker
   * @param {string} [customToken] - Optional JWT token override
   * @param {() => void} [onConnected] - Optional connection callback
   */
  async connect(customToken, onConnected) {
    // Feature Flag: If live backend is disabled, do not initiate WebSocket network connection
    if (!ENV_CONFIG.USE_LIVE_BACKEND) {
      return;
    }

    const token = customToken || tokenManager.getAccessToken();

    // Do not attempt connection without an auth token or with an invalid mock token string
    if (!token || token.startsWith('mock_')) {
      return;
    }

    if (this.client && this.client.active) {
      if (this._isConnected && onConnected) onConnected();
      return;
    }

    try {
      const SockJS = await loadSockJS();
      this.client = new Client({
        // 1. SockJS factory for fallback across corporate proxies & environments
        webSocketFactory: () => {
          const wsUrl = token
            ? `${ENV_CONFIG.WS_SOCKJS_URL}?token=${encodeURIComponent(token)}`
            : ENV_CONFIG.WS_SOCKJS_URL;
          return new SockJS(wsUrl);
        },

        // 2. STOMP CONNECT frame authentication headers
        connectHeaders: token
          ? {
              Authorization: `Bearer ${token}`,
              token: token,
              'X-Auth-Token': token
            }
          : {},

        debug: (msg) => {
          if (ENV_CONFIG.ENABLE_REQUEST_LOGGING) {
            console.debug('[STOMP]:', msg);
          }
        },

        reconnectDelay: ENV_CONFIG.WS_RECONNECT_DELAY_MS,
        heartbeatIncoming: ENV_CONFIG.WS_HEARTBEAT_INCOMING_MS,
        heartbeatOutgoing: ENV_CONFIG.WS_HEARTBEAT_OUTGOING_MS,

        onConnect: (frame) => {
          this._isConnected = true;
          console.log('>> [WS] Connected to RailConnect STOMP Broker');
          if (onConnected) onConnected();
          this.connectionListeners.forEach((cb) => {
            try {
              cb(true, frame);
            } catch (e) {
              console.error(e);
            }
          });
        },

        onStompError: (frame) => {
          console.error('>> [WS ERROR] Broker reported error:', frame.headers?.['message'], frame.body);
          this.errorListeners.forEach((cb) => {
            try {
              cb(frame);
            } catch (e) {
              console.error(e);
            }
          });
        },

        onWebSocketClose: () => {
          const wasConnected = this._isConnected;
          this._isConnected = false;
          if (wasConnected) {
            console.info('[WS] Connection closed. Auto-reconnecting in background...');
          }
          this.connectionListeners.forEach((cb) => {
            try {
              cb(false);
            } catch (e) {
              console.error(e);
            }
          });
        }
      });

      this.client.activate();
    } catch (err) {
      console.warn('>> [WS ERROR] Failed to initialize WebSocket client:', err);
    }
  }

  /**
   * Generic subscription helper with JSON parser
   * @template T
   * @param {string} destination - Topic or Queue destination URI
   * @param {(payload: T) => void} callback - Event payload handler
   * @returns {string} Subscription ID
   */
  subscribe(destination, callback) {
    if (!this.client || !this.client.active) {
      // Auto-connect if not yet activated
      this.connect();
    }

    const subId = `${destination}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const doSubscribe = () => {
      if (!this.client || !this.client.connected) return;
      try {
        const stompSub = this.client.subscribe(destination, (message) => {
          try {
            const parsed = JSON.parse(message.body);
            callback(parsed);
          } catch {
            callback(message.body);
          }
        });
        this.subscriptions.set(subId, stompSub);
      } catch (err) {
        console.warn(`[WS] Failed to subscribe to ${destination}:`, err);
      }
    };

    if (this._isConnected) {
      doSubscribe();
    } else {
      // Register one-time listener to subscribe upon connection
      const unsub = this.onConnectionChange((connected) => {
        if (connected) {
          doSubscribe();
          unsub();
        }
      });
    }

    return subId;
  }

  /**
   * Unsubscribe by subscription ID
   * @param {string} subId
   */
  unsubscribe(subId) {
    const sub = this.subscriptions.get(subId);
    if (sub) {
      try {
        sub.unsubscribe();
      } catch (err) {
        console.warn('Error unsubscribing:', err);
      }
      this.subscriptions.delete(subId);
    }
  }

  /**
   * Subscribe to connection status changes
   * @param {(connected: boolean, frame?: any) => void} callback
   * @returns {() => void} Unsubscribe listener
   */
  onConnectionChange(callback) {
    this.connectionListeners.add(callback);
    return () => this.connectionListeners.delete(callback);
  }

  /**
   * Subscribe to STOMP protocol errors
   * @param {(errorFrame: any) => void} callback
   * @returns {() => void}
   */
  onError(callback) {
    this.errorListeners.add(callback);
    return () => this.errorListeners.delete(callback);
  }

  /**
   * Check connection status
   * @returns {boolean}
   */
  get isConnected() {
    return this._isConnected && Boolean(this.client?.connected);
  }

  /**
   * Cleanly disconnect and tear down subscriptions
   */
  disconnect() {
    if (this.client) {
      this.subscriptions.forEach((sub) => {
        try {
          sub.unsubscribe();
        } catch (e) {
          console.warn('Error unsubscribing during disconnect:', e);
        }
      });
      this.subscriptions.clear();
      this.client.deactivate();
      this.client = null;
      this._isConnected = false;
      console.log('>> [WS] STOMP Client Disconnected');
    }
  }
}

export const wsService = new RailConnectWebSocketService();
export default wsService;
