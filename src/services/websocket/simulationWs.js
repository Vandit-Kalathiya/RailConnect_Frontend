import { Client } from '@stomp/stompjs';
import { ENV_CONFIG } from '../../config/env.config.js';
import { tokenManager } from '../http/tokenManager.js';

let sockJsSimPromise = null;
const loadSockJS = () => {
  if (!sockJsSimPromise) {
    sockJsSimPromise = import('sockjs-client').then((m) => m.default || m);
  }
  return sockJsSimPromise;
};

class SimulationWebSocketClient {
  constructor() {
    this.client = null;
    this.subscriptions = new Map();
    this.connectionListeners = new Set();
    this.isConnected = false;
    this.isConnecting = false;
    this.retryCount = 0;
    this.maxRetries = 3;
  }

  async connect(customUrl, onConnected) {
    // Feature Flag: If live backend is disabled, do not attempt network connections
    if (!ENV_CONFIG.USE_LIVE_BACKEND) {
      this.isConnected = false;
      this.isConnecting = false;
      this.notifyConnectionState(false);
      return;
    }

    if (this.client && this.client.active) {
      if (this.isConnected && onConnected) onConnected();
      return;
    }

    const wsUrl = customUrl || ENV_CONFIG.WS_SIMULATION_URL || 'http://localhost:4000/ws/simulation';

    this.isConnecting = true;

    try {
      const SockJS = await loadSockJS();
      this.client = new Client({
        webSocketFactory: () => new SockJS(wsUrl),
        beforeConnect: () => {
          const token = tokenManager.getAccessToken();
          this.client.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
        },
        reconnectDelay: 10000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
        debug: () => {},
        onConnect: () => {
          this.isConnected = true;
          this.isConnecting = false;
          this.retryCount = 0;
          console.log('[SIM-WS] Connected to Simulation Broker');
          if (onConnected) onConnected();
          this.notifyConnectionState(true);
          this.resubscribeAll();
        },
        onStompError: (frame) => {
          console.warn('[SIM-WS ERROR]', frame.headers?.['message'], frame.body);
          this.notifyConnectionState(false);
        },
        onWebSocketClose: () => {
          this.isConnected = false;
          this.isConnecting = false;
          this.retryCount += 1;
          if (this.retryCount >= this.maxRetries) {
            // Stop aggressive retrying to prevent 404 flooding
            if (this.client) {
              try {
                this.client.deactivate();
              } catch {
                // ignore
              }
            }
          }
          this.notifyConnectionState(false);
        }
      });

      this.client.activate();
    } catch (err) {
      console.warn('[SIM-WS] Connection unavailable:', err.message);
      this.isConnected = false;
      this.isConnecting = false;
      this.notifyConnectionState(false);
    }
  }

  subscribe(destination, callback) {
    if (!destination || typeof callback !== 'function') return () => {};

    if (!this.subscriptions.has(destination)) {
      this.subscriptions.set(destination, {
        stompSub: null,
        callbacks: new Set()
      });
    }

    const entry = this.subscriptions.get(destination);
    entry.callbacks.add(callback);

    if (this.client && this.client.connected && !entry.stompSub) {
      try {
        entry.stompSub = this.client.subscribe(destination, (message) => {
          try {
            const payload = JSON.parse(message.body);
            entry.callbacks.forEach((cb) => cb(payload));
          } catch {
            entry.callbacks.forEach((cb) => cb(message.body));
          }
        });
      } catch (err) {
        console.warn(`[SIM-WS] Subscription error for ${destination}:`, err);
      }
    }

    return () => {
      if (this.subscriptions.has(destination)) {
        const currentEntry = this.subscriptions.get(destination);
        currentEntry.callbacks.delete(callback);
        if (currentEntry.callbacks.size === 0) {
          if (currentEntry.stompSub) {
            try {
              currentEntry.stompSub.unsubscribe();
            } catch {
              // ignore
            }
          }
          this.subscriptions.delete(destination);
        }
      }
    };
  }

  resubscribeAll() {
    if (!this.client || !this.client.connected) return;

    this.subscriptions.forEach((entry, destination) => {
      if (entry.stompSub) {
        try {
          entry.stompSub.unsubscribe();
        } catch {
          // ignore
        }
      }

      try {
        entry.stompSub = this.client.subscribe(destination, (message) => {
          try {
            const payload = JSON.parse(message.body);
            entry.callbacks.forEach((cb) => cb(payload));
          } catch {
            entry.callbacks.forEach((cb) => cb(message.body));
          }
        });
      } catch (err) {
        console.warn(`[SIM-WS] Resubscribe failed for ${destination}:`, err);
      }
    });
  }

  onConnectionChange(callback) {
    this.connectionListeners.add(callback);
    callback(this.isConnected);
    return () => this.connectionListeners.delete(callback);
  }

  notifyConnectionState(state) {
    this.connectionListeners.forEach((cb) => {
      try {
        cb(state);
      } catch (e) {
        console.error(e);
      }
    });
  }

  disconnect() {
    if (this.client) {
      try {
        this.client.deactivate();
      } catch {
        // ignore
      }
      this.client = null;
    }
    this.isConnected = false;
    this.isConnecting = false;
    this.notifyConnectionState(false);
  }
}

export const simulationWs = new SimulationWebSocketClient();
export default simulationWs;
