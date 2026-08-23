import apiClient from '../../../api/client.js';
import { tokenManager } from '../../../services/http/tokenManager.js';

export const authApi = {
  /**
   * POST /api/v1/auth/login
   * @param {{ identifier: string, password: string }} credentials
   */
  login: async (credentials) => {
    return apiClient.post('/api/v1/auth/login', {
      identifier: credentials.identifier || credentials.email || credentials.phoneNumber,
      password: credentials.password
    });
  },

  /**
   * POST /api/v1/auth/register
   * @param {{ email: string, password: string, fullName: string, phoneNumber?: string }} data
   */
  register: async (data) => {
    return apiClient.post('/api/v1/auth/register', {
      email: data.email,
      password: data.password,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber || undefined
    });
  },

  /**
   * POST /api/v1/auth/mfa/verify
   * @param {{ mfaSessionToken: string, code: string, totpCode?: string }} payload
   */
  verifyMfa: async (payload) => {
    const code = (payload.code || payload.totpCode || '').toString().trim();
    return apiClient.post('/api/v1/auth/mfa/verify', {
      mfaSessionToken: payload.mfaSessionToken,
      code,
      totpCode: code
    });
  },

  /**
   * POST /api/v1/auth/otp/request
   * @param {{ phoneNumber: string }} payload
   */
  requestOtp: async (payload) => {
    return apiClient.post('/api/v1/auth/otp/request', {
      phoneNumber: payload.phoneNumber
    });
  },

  /**
   * POST /api/v1/auth/otp/verify
   * @param {{ phoneNumber: string, otp: string }} payload
   */
  verifyOtp: async (payload) => {
    return apiClient.post('/api/v1/auth/otp/verify', {
      phoneNumber: payload.phoneNumber,
      otp: payload.otp
    });
  },

  /**
   * GET /api/v1/auth/verify-email?token={token}
   * @param {string} token
   */
  verifyEmail: async (token) => {
    return apiClient.get('/api/v1/auth/verify-email', {
      params: { token }
    });
  },

  /**
   * POST /api/v1/auth/forgot-password
   * @param {string} email
   */
  forgotPassword: async (email) => {
    return apiClient.post('/api/v1/auth/forgot-password', {
      email
    });
  },

  /**
   * POST /api/v1/auth/reset-password
   * @param {{ token: string, newPassword: string }} payload
   */
  resetPassword: async (payload) => {
    return apiClient.post('/api/v1/auth/reset-password', {
      token: payload.token,
      newPassword: payload.newPassword
    });
  },

  /**
   * POST /api/v1/auth/refresh
   * @param {string} refreshToken
   */
  refreshToken: async (refreshToken) => {
    return apiClient.post('/api/v1/auth/refresh', {
      refreshToken: refreshToken || tokenManager.getRefreshToken()
    });
  },

  /**
   * POST /api/v1/auth/logout
   * @param {string} [refreshToken]
   */
  logout: async (refreshToken) => {
    const token = refreshToken || tokenManager.getRefreshToken();
    return apiClient.post('/api/v1/auth/logout', token ? { refreshToken: token } : {});
  },

  /**
   * POST /api/v1/auth/logout-all
   */
  logoutAll: async () => {
    return apiClient.post('/api/v1/auth/logout-all');
  },

  /**
   * GET /api/v1/auth/sessions
   */
  getSessions: async () => {
    return apiClient.get('/api/v1/auth/sessions');
  },

  /**
   * DELETE /api/v1/auth/sessions/{sessionId}
   */
  revokeSession: async (sessionId) => {
    return apiClient.delete(`/api/v1/auth/sessions/${sessionId}`);
  },

  /**
   * POST /api/v1/auth/mfa/setup
   */
  setupMfa: async () => {
    return apiClient.post('/api/v1/auth/mfa/setup');
  },

  /**
   * POST /api/v1/auth/mfa/confirm
   * @param {{ code?: string, totpCode?: string } | string} payload
   */
  confirmMfa: async (payload) => {
    const code = typeof payload === 'string' 
      ? payload.trim() 
      : (payload?.code || payload?.totpCode || '').toString().trim();

    return apiClient.post('/api/v1/auth/mfa/confirm', {
      code,
      totpCode: code
    });
  },

  /**
   * POST /api/v1/auth/mfa/disable
   * @param {{ password?: string, code?: string, verification?: string }} payload
   */
  disableMfa: async (payload) => {
    const verification = payload.verification || payload.code || payload.password;
    return apiClient.post('/api/v1/auth/mfa/disable', {
      password: payload.password,
      code: payload.code || verification,
      totpCode: payload.code || verification,
      verification
    });
  }
};

export default authApi;
