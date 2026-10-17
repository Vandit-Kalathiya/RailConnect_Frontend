import axios from 'axios';
import { ENV_CONFIG } from '../config/env.config.js';
import { tokenManager } from '../services/http/tokenManager.js';

// Base API Gateway client (Port 4000)
export const apiClient = axios.create({
  baseURL: ENV_CONFIG.API_BASE_URL,
  timeout: ENV_CONFIG.REQUEST_TIMEOUT_MS || 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

// Simulation Service Gateway client (All traffic routes strictly through API Gateway on Port 4000)
export const simulationApiClient = axios.create({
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

const attachInterceptors = (client) => {
  // Request interceptor: Attach JWT token, correlation ID, and guard unauthenticated calls to protected routes
  client.interceptors.request.use(
    (config) => {
      const isPublic = isPublicEndpoint(config.url);
      const token = tokenManager.getAccessToken();

      // If endpoint requires authentication and user has no access token, prevent network request
      if (!isPublic && !token) {
        const authGuardErr = new Error(`[AuthGuard] Protected request to '${config.url}' cancelled: User is not authenticated.`);
        authGuardErr.isAuthGuard = true;
        authGuardErr.status = 401;
        return Promise.reject(authGuardErr);
      }

      // Attach Authorization header for authenticated endpoints (avoid sending invalid mock strings)
      if (token && !token.startsWith('mock_')) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Attach tracing correlation ID
      if (!config.headers['X-Correlation-Id']) {
        config.headers['X-Correlation-Id'] = `rc-${Math.random().toString(36).substring(2, 9)}`;
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor: Extract data and handle errors
  client.interceptors.response.use(
    (response) => {
      if (response.data && typeof response.data === 'object') {
        if ('data' in response.data && response.data.success !== undefined) {
          return response.data.data !== null && response.data.data !== undefined
            ? response.data.data
            : response.data;
        }
        return response.data;
      }
      return response.data;
    },
    async (error) => {
      // If error was intercepted by client AuthGuard, reject cleanly without attempting refresh
      if (error?.isAuthGuard) {
        return Promise.reject(error);
      }

      const originalRequest = error.config;

      // Handle 401 Unauthorized for token refresh
      if (error.response && error.response.status === 401 && originalRequest && !originalRequest._retry) {
        originalRequest._retry = true;
        const refreshToken = tokenManager.getRefreshToken();
        if (refreshToken) {
          try {
            const res = await axios.post(`${ENV_CONFIG.API_BASE_URL}/api/v1/auth/refresh`, {
              refreshToken
            });
            const newToken = res.data?.data?.accessToken || res.data?.accessToken;
            if (newToken) {
              tokenManager.setTokens(newToken, refreshToken);
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return client(originalRequest);
            }
          } catch {
            tokenManager.clearTokens();
          }
        }
      }

      const message =
        error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.message ||
        'Network request failed';

      return Promise.reject(new Error(message));
    }
  );
};

attachInterceptors(apiClient);
attachInterceptors(simulationApiClient);

export default apiClient;
