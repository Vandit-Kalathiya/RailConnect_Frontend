/**
 * Secure Token & Session Manager
 * Manages JWT access and refresh tokens, concurrency mutex queue for 401 token refreshes,
 * and session lifecycle events.
 */

import { storage } from '../../utils/storage.js';
import { ENV_CONFIG } from '../../config/env.config.js';

class TokenManager {
  constructor() {
    this._isRefreshing = false;
    this._failedQueue = [];
    this._sessionExpiredListeners = new Set();
  }

  /**
   * Retrieve current JWT access token
   * @returns {string|null}
   */
  getAccessToken() {
    return storage.getItem(ENV_CONFIG.STORAGE_KEYS.ACCESS_TOKEN, null);
  }

  /**
   * Store JWT access token
   * @param {string} token
   */
  setAccessToken(token) {
    if (token) {
      storage.setItem(ENV_CONFIG.STORAGE_KEYS.ACCESS_TOKEN, token);
      storage.setItem(ENV_CONFIG.STORAGE_KEYS.AUTH_TIMESTAMP, Date.now());
    } else {
      storage.removeItem(ENV_CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    }
  }

  /**
   * Retrieve refresh token
   * @returns {string|null}
   */
  getRefreshToken() {
    return storage.getItem(ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN, null);
  }

  /**
   * Store refresh token
   * @param {string} token
   */
  setRefreshToken(token) {
    if (token) {
      storage.setItem(ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN, token);
    } else {
      storage.removeItem(ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
    }
  }

  /**
   * Store both tokens
   * @param {string} accessToken
   * @param {string} refreshToken
   */
  setTokens(accessToken, refreshToken) {
    this.setAccessToken(accessToken);
    if (refreshToken) {
      this.setRefreshToken(refreshToken);
    }
  }

  /**
   * Check if user has an active session token
   * @returns {boolean}
   */
  hasTokens() {
    return Boolean(this.getAccessToken() || this.getRefreshToken());
  }

  /**
   * Clear all auth credentials and notify listeners
   */
  clearSession() {
    storage.removeItem(ENV_CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    storage.removeItem(ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
    storage.removeItem(ENV_CONFIG.STORAGE_KEYS.USER_PROFILE);
    storage.removeItem(ENV_CONFIG.STORAGE_KEYS.AUTH_TIMESTAMP);

    this._failedQueue = [];
    this._isRefreshing = false;

    this.notifySessionExpired();
  }

  /**
   * Subscribe to session expiration events (e.g. refresh failed)
   * @param {() => void} callback
   * @returns {() => void} Unsubscribe function
   */
  onSessionExpired(callback) {
    this._sessionExpiredListeners.add(callback);
    return () => this._sessionExpiredListeners.delete(callback);
  }

  /**
   * Notify all registered listeners that session has expired
   */
  notifySessionExpired() {
    this._sessionExpiredListeners.forEach((listener) => {
      try {
        listener();
      } catch (err) {
        console.error('Error in session expired listener:', err);
      }
    });
  }

  // --- Mutex Queue Methods for Concurrency Management ---

  get isRefreshing() {
    return this._isRefreshing;
  }

  set isRefreshing(val) {
    this._isRefreshing = Boolean(val);
  }

  /**
   * Add a request promise to the wait queue while refreshing
   * @param {(token: string) => void} resolve
   * @param {(err: any) => void} reject
   */
  enqueueRequest(resolve, reject) {
    this._failedQueue.push({ resolve, reject });
  }

  /**
   * Process all queued requests once refresh succeeds or fails
   * @param {any} error
   * @param {string|null} token
   */
  processQueue(error, token = null) {
    this._failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });
    this._failedQueue = [];
  }
}

export const tokenManager = new TokenManager();
export default tokenManager;
