/**
 * Production-Grade Axios HTTP Client
 * Features:
 * - Centralized Gateway Routing
 * - Automatic Bearer Token & Correlation Tracing Injection
 * - Client AuthGuard to prevent unauthenticated protected API calls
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

 // re-probe every 15s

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
  timeout: ENV_CONFIG.REQUEST_TIMEOUT_MS || 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

export const isPublicEndpoint = (url = '') => {
  if (!url) return false;
  const path = url.split('?')[0];

  const publicPrefixes = [
    '/api/v1/auth/login',
    '/api/v1/auth/register',
    '/api/v1/auth/mfa/verify',
    '/api/v1/auth/otp/request',
    '/api/v1/auth/otp/verify',
    '/api/v1/auth/verify-email',
    '/api/v1/auth/forgot-password',
    '/api/v1/auth/reset-password',
    '/api/v1/auth/refresh',
    '/api/v1/notifications',
    '/api/v1/users',
    '/api/v1/ai/recommendations',
    '/api/v1/recommendations',
    '/api/v1/bookings',
    '/api/v1/trains',
    '/api/v1/stations',
    '/api/v1/availability',
    '/api/v1/catalog',
    '/api/v1/waitlist',
    '/api/v1/rac',
    '/api/v1/inventory',
    '/api/v1/feedback/train',
    '/actuator'
  ];

  return publicPrefixes.some((prefix) => path.startsWith(prefix) || path.includes(prefix));
};

// 2. Request Interceptor: Attach JWT Token & Tracing Headers
apiClient.interceptors.request.use(
  (config) => {
    const isPublic = isPublicEndpoint(config.url);
    const token = tokenManager.getAccessToken();

    // If endpoint requires authentication and user is not authenticated, suppress network call
    if (!isPublic && !token) {
      const authGuardErr = new Error(`[AuthGuard] Protected request to '${config.url}' cancelled: User is not authenticated.`);
      authGuardErr.isAuthGuard = true;
      authGuardErr.status = 401;
      return Promise.reject(normalizeApiError(authGuardErr));
    }

    if (token && !token.startsWith('mock_') && config.headers) {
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
    // If intercepted by AuthGuard, reject immediately without retry
    if (error?.isAuthGuard) {
      return Promise.reject(normalizeApiError(error));
    }

    const originalRequest = error.config;

    // Check if error is 401 and request has not already been retried
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      const isPublic = isPublicEndpoint(originalRequest.url);
      const isAuthRoute =
        originalRequest.url?.includes(API_ENDPOINTS.AUTH.LOGIN) ||
        originalRequest.url?.includes(API_ENDPOINTS.AUTH.REFRESH) ||
        originalRequest.url?.includes(API_ENDPOINTS.AUTH.REGISTER);

      // Do not attempt token refresh for login/register/refresh or public/preauthorized endpoints
      if (isAuthRoute || isPublic) {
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
      if (!refreshToken || refreshToken.startsWith('mock_')) {
        tokenManager.isRefreshing = false;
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
 * Universal safe request executor for API Gateway calls
 * Executes live API call, extracts payload from ApiResponse envelope,
 * and propagates real backend errors to caller.
 *
 * @template T
 * @param {() => Promise<any>} apiFn - Live network call
 * @returns {Promise<T>}
 */
export async function executeRequest(apiFn) {
  try {
    const response = await apiFn();
    isGatewayReachable = true;


    if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
      return response.data;
    }
    return response;
  } catch (error) {
    if (error?.code === 'NETWORK_ERROR' || error?.status === 0 || error?.code === 'ECONNABORTED') {
      isGatewayReachable = false;

    }
    throw error;
  }
}

export default apiClient;
