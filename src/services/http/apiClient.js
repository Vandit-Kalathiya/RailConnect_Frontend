/**
 * Production-Grade Axios HTTP Client
 * Features:
 * - Centralized Gateway Routing
 * - Automatic Bearer Token & Correlation Tracing Injection
 * - Seamless 401 Refresh Mutex Queue
 * - Normalized Error Handling with ApiError
 * - Intelligent Offline / Standalone Mock Fallback (with zero-latency offline caching)
 */

import axios from 'axios';
import { ENV_CONFIG } from '../../config/env.config.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { tokenManager } from './tokenManager.js';
import { normalizeApiError } from './errorHandler.js';

// Gateway Health Tracker
let isGatewayReachable = null; // null = unprobed, true = online, false = offline
let lastProbeTime = 0;
const PROBE_INTERVAL_MS = 15000; // re-probe every 15s

// Helper to generate UUIDv4 for distributed tracing
export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Device ID generator/getter
export function getDeviceId() {
  let deviceId = localStorage.getItem(ENV_CONFIG.STORAGE_KEYS.DEVICE_ID);
  if (!deviceId) {
    deviceId = `dev_${generateUUID()}`;
    localStorage.setItem(ENV_CONFIG.STORAGE_KEYS.DEVICE_ID, deviceId);
  }
  return deviceId;
}

// 1. Primary Axios Instance (short timeout for offline resilience)
export const apiClient = axios.create({
  baseURL: ENV_CONFIG.API_BASE_URL,
  timeout: 3000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

const isPublicAuthEndpoint = (url = '') => {
  const publicPaths = [
    '/api/v1/auth/login',
    '/api/v1/auth/register',
    '/api/v1/auth/mfa/verify',
    '/api/v1/auth/otp/request',
    '/api/v1/auth/otp/verify',
    '/api/v1/auth/verify-email',
    '/api/v1/auth/forgot-password',
    '/api/v1/auth/reset-password',
    '/api/v1/auth/refresh'
  ];
  return publicPaths.some((p) => url.includes(p));
};

// 2. Request Interceptor: Attach JWT Token & Tracing Headers
apiClient.interceptors.request.use(
  (config) => {
    const isPublic = isPublicAuthEndpoint(config.url);
    const token = tokenManager.getAccessToken();
    if (token && !isPublic && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.headers) {
      if (!config.headers['X-Correlation-Id']) {
        config.headers['X-Correlation-Id'] = generateUUID();
      }
      if (!config.headers['X-Device-Id']) {
        config.headers['X-Device-Id'] = getDeviceId();
      }
    }

    if (ENV_CONFIG.ENABLE_REQUEST_LOGGING && isGatewayReachable) {
      console.debug(`[HTTP REQ] ${config.method?.toUpperCase()} ${config.url}`, config.params || config.data || '');
    }

    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

// 3. Response Interceptor: Auto-Refresh on 401 Unauthorized & Payload Unwrapping
apiClient.interceptors.response.use(
  (response) => {
    isGatewayReachable = true;
    if (ENV_CONFIG.ENABLE_REQUEST_LOGGING) {
      console.debug(`[HTTP RES] ${response.status} ${response.config.url}`, response.data);
    }
    // Unwrap ApiResponse envelope: return response.data directly
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 and request has not already been retried
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      const isAuthRoute =
        originalRequest.url?.includes(API_ENDPOINTS.AUTH.LOGIN) ||
        originalRequest.url?.includes(API_ENDPOINTS.AUTH.REFRESH) ||
        originalRequest.url?.includes(API_ENDPOINTS.AUTH.REGISTER);

      // Do not attempt token refresh for login/register/refresh endpoints themselves
      if (isAuthRoute) {
        return Promise.reject(normalizeApiError(error));
      }

      // If another refresh request is already pending, enqueue this request
      if (tokenManager.isRefreshing) {
        return new Promise((resolve, reject) => {
          tokenManager.enqueueRequest(resolve, reject);
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(normalizeApiError(err)));
      }

      originalRequest._retry = true;
      tokenManager.isRefreshing = true;

      const refreshToken = tokenManager.getRefreshToken();
      if (!refreshToken) {
        tokenManager.clearSession();
        return Promise.reject(normalizeApiError(error));
      }

      try {
        const response = await axios.post(
          `${ENV_CONFIG.API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
          { refreshToken },
          {
            headers: {
              'Content-Type': 'application/json',
              'X-Correlation-Id': generateUUID()
            },
            timeout: 3000
          }
        );

        const newAccessToken = response.data?.data?.accessToken;
        const newRefreshToken = response.data?.data?.refreshToken;

        if (!newAccessToken) {
          throw new Error('Refresh endpoint did not return a valid access token.');
        }

        tokenManager.setTokens(newAccessToken, newRefreshToken || refreshToken);
        apiClient.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        tokenManager.processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshErr) {
        tokenManager.processQueue(refreshErr, null);
        tokenManager.clearSession();
        return Promise.reject(normalizeApiError(refreshErr));
      } finally {
        tokenManager.isRefreshing = false;
      }
    }

    return Promise.reject(normalizeApiError(error));
  }
);

/**
 * Universal safe request executor with intelligent mock fallback
 * If backend gateway is offline, immediately returns mock data with 0 latency.
 * Periodically re-probes gateway in background so when backend is started, live API calls resume seamlessly.
 *
 * @template T
 * @param {() => Promise<any>} apiFn - Live network call
 * @param {() => Promise<T>} [mockFn] - Optional mock fallback
 * @returns {Promise<T>}
 */
export async function executeRequest(apiFn, mockFn) {
  // Feature Flag: If live backend is not enabled, serve mock fallback directly
  if (!ENV_CONFIG.USE_LIVE_BACKEND && mockFn) {
    return await mockFn();
  }

  const now = Date.now();

  // If we recently detected gateway is offline and probe interval hasn't elapsed, immediately return mock data
  if (isGatewayReachable === false && (now - lastProbeTime < PROBE_INTERVAL_MS) && mockFn && ENV_CONFIG.MOCK_FALLBACK_ENABLED) {
    return await mockFn();
  }

  try {
    const response = await apiFn();
    isGatewayReachable = true;
    lastProbeTime = now;

    if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
      return response.data;
    }
    return response;
  } catch (error) {
    // If backend gateway is unreachable (connection refused / timeout)
    if (
      mockFn &&
      ENV_CONFIG.MOCK_FALLBACK_ENABLED &&
      (error.code === 'NETWORK_ERROR' || error.status === 0 || error.code === 'ECONNABORTED' || error.status === 404 || error.status >= 500)
    ) {
      isGatewayReachable = false;
      lastProbeTime = now;
      return await mockFn();
    }
    throw error;
  }
}

export default apiClient;
