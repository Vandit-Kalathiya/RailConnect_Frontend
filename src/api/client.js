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

// Simulation Service direct client (Port 4008 or Gateway fallback)
export const simulationApiClient = axios.create({
  baseURL: ENV_CONFIG.SIMULATION_API_URL || ENV_CONFIG.API_BASE_URL,
  timeout: ENV_CONFIG.REQUEST_TIMEOUT_MS || 15000,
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

const attachInterceptors = (client) => {
  // Request interceptor: Attach JWT token and Correlation ID
  client.interceptors.request.use(
    (config) => {
      const isPublic = isPublicAuthEndpoint(config.url);
      const token = tokenManager.getAccessToken();

      // Only attach Authorization header for authenticated endpoints
      if (token && !isPublic) {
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
      const originalRequest = error.config;

      // Handle 401 Unauthorized for token refresh
      if (error.response && error.response.status === 401 && !originalRequest._retry) {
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
          } catch (refreshErr) {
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
