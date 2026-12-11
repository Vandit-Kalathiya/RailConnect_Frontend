/**
 * Secure Token & Session Manager
 * Manages JWT access and refresh tokens, concurrency mutex queue for 401 token refreshes,
 * and session lifecycle events.
 */

import { storage } from '../../utils/storage.js';
import { clearUserData } from '../../utils/sessionCleanup.js';
import { ENV_CONFIG } from '../../config/env.config.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import axios from 'axios';

// Helper to generate UUIDv4 for distributed tracing
function generateTraceId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Decode JWT payload safely
 * @param {string} token
 * @returns {object|null}
 */
export function parseJwt(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

class TokenManager {
  constructor() {
    this._isRefreshing = false;
    this._failedQueue = [];
    this._sessionExpiredListeners = new Set();
    this._tokenRefreshedListeners = new Set();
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
    this.notifyTokenRefreshed(accessToken);
  }

  /**
   * Check if user has an active session token
   * @returns {boolean}
   */
  hasTokens() {
    return Boolean(this.getAccessToken() || this.getRefreshToken());
  }

  /**
   * Check if a token is expired (or near expiration with buffer)
   * @param {string} token
   * @param {number} bufferSeconds
   * @returns {boolean}
   */
  isTokenExpired(token, bufferSeconds = 30) {
    if (!token) return true;
    if (token.startsWith('mock_')) return false;
    const claims = parseJwt(token);
    if (!claims || !claims.exp) return false;
    return (claims.exp * 1000) <= (Date.now() + bufferSeconds * 1000);
  }

  /**
   * Check if the current stored access token is expired
   * @param {number} bufferSeconds
   * @returns {boolean}
   */
  isAccessTokenExpired(bufferSeconds = 30) {
    const token = this.getAccessToken();
    return !token || this.isTokenExpired(token, bufferSeconds);
  }

  /**
   * Refresh access token using stored refresh token.
   * Handles concurrency mutex: if a refresh is already in-flight, returns a Promise that
   * resolves when the in-flight refresh completes.
   * @returns {Promise<string>}
   */
  async refreshTokens() {
    if (this._isRefreshing) {
      return new Promise((resolve, reject) => {
        this.enqueueRequest(resolve, reject);
      });
    }

    const refreshToken = this.getRefreshToken();
    if (!refreshToken || refreshToken.startsWith('mock_')) {
      return null;
    }

    this._isRefreshing = true;

    try {
      const response = await axios.post(
        `${ENV_CONFIG.API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
        { refreshToken },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Correlation-Id': generateTraceId()
          },
          timeout: 10000
        }
      );

      const newAccessToken = response.data?.data?.accessToken;
      const newRefreshToken = response.data?.data?.refreshToken;

      if (!newAccessToken) {
        throw new Error('Refresh endpoint did not return a valid access token.');
      }

      this.setTokens(newAccessToken, newRefreshToken || refreshToken);
      this.processQueue(null, newAccessToken);
      return newAccessToken;
    } catch (err) {
      this.processQueue(err, null);
      this.clearSession();
      throw err;
    } finally {
      this._isRefreshing = false;
    }
  }

  /**
   * Return a guaranteed valid access token.
   * If the current access token is expired but a refresh token exists, refreshes automatically.
   * @returns {Promise<string|null>}
   */
  async getValidAccessToken() {
    const token = this.getAccessToken();
    if (token && !this.isAccessTokenExpired()) {
      return token;
    }
    if (this.getRefreshToken()) {
      try {
        return await this.refreshTokens();
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Clear all auth credentials and optionally notify session-expired listeners
   * @param {{ notifyExpired?: boolean }} [options]
   */
  clearSession({ notifyExpired = true } = {}) {
    storage.removeItem(ENV_CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    storage.removeItem(ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
    storage.removeItem(ENV_CONFIG.STORAGE_KEYS.USER_PROFILE);
    storage.removeItem(ENV_CONFIG.STORAGE_KEYS.AUTH_TIMESTAMP);

    // Clear everything else that holds user data. Previously only the four keys above were removed,
    // which left AI chat history, the booking session and payment idempotency keys behind — readable
    // by the next person to use the device. See utils/sessionCleanup.js for the full list.
    clearUserData();

    this._failedQueue = [];
    this._isRefreshing = false;

    if (notifyExpired) {
      this.notifySessionExpired();
    }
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
   * Subscribe to token refreshed events
   * @param {(token: string) => void} callback
   * @returns {() => void} Unsubscribe function
   */
  onTokenRefreshed(callback) {
    this._tokenRefreshedListeners.add(callback);
    return () => this._tokenRefreshedListeners.delete(callback);
  }

  notifySessionExpired() {
    this._sessionExpiredListeners.forEach((listener) => {
      try {
        listener();
      } catch (err) {
        console.error('Error in session expired listener:', err);
      }
    });
  }

  notifyTokenRefreshed(newToken) {
    this._tokenRefreshedListeners.forEach((listener) => {
      try {
        listener(newToken);
      } catch (err) {
        console.error('Error in token refreshed listener:', err);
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
