/**
 * 1. Authentication & Session Security Service (/api/v1/auth)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { tokenManager } from '../http/tokenManager.js';
import { mockFallback } from '../http/mockFallback.js';

export const authService = {
  /**
   * 1.1 Register New Account
   * @param {{ email: string, password: string, fullName: string, phoneNumber?: string }} payload
   */
  async register(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.REGISTER, payload),
      () => mockFallback.register(payload)
    );
  },

  /**
   * 1.2 Verify Email Address
   * @param {string} token
   */
  async verifyEmail(token) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AUTH.VERIFY_EMAIL, { params: { token } }),
      () => Promise.resolve(null)
    );
  },

  /**
   * 1.3 User Login
   * @param {{ email: string, password: string }} credentials
   */
  async login(credentials) {
    const data = await executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.LOGIN, credentials),
      () => mockFallback.login(credentials)
    );

    // If login is successful and no MFA is required, store tokens
    if (data && data.accessToken) {
      tokenManager.setTokens(data.accessToken, data.refreshToken);
    }
    return data;
  },

  /**
   * 1.4 MFA TOTP Verification
   * @param {{ mfaToken: string, code: string }} payload
   */
  async verifyMfa(payload) {
    const data = await executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.MFA_VERIFY, payload),
      () => mockFallback.login({ email: 'mfa.user@railconnect.io' })
    );

    if (data && data.accessToken) {
      tokenManager.setTokens(data.accessToken, data.refreshToken);
    }
    return data;
  },

  /**
   * 1.5 Passwordless OTP Request
   * @param {{ identifier: string, channel?: 'EMAIL' | 'SMS' }} payload
   */
  async requestOtp(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.OTP_REQUEST, payload),
      () => Promise.resolve({ referenceId: `otp_ref_${Date.now().toString(36)}` })
    );
  },

  /**
   * 1.6 Passwordless OTP Verification & Login
   * @param {{ identifier: string, otp: string }} payload
   */
  async verifyOtp(payload) {
    const data = await executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.OTP_VERIFY, payload),
      () => mockFallback.login({ email: payload.identifier })
    );

    if (data && data.accessToken) {
      tokenManager.setTokens(data.accessToken, data.refreshToken);
    }
    return data;
  },

  /**
   * 1.7 Refresh Access Token
   * @param {string} [refreshToken]
   */
  async refreshToken(refreshToken) {
    const token = refreshToken || tokenManager.getRefreshToken();
    const data = await executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.REFRESH, { refreshToken: token }),
      () => mockFallback.refresh()
    );

    if (data && data.accessToken) {
      tokenManager.setTokens(data.accessToken, data.refreshToken || token);
    }
    return data;
  },

  /**
   * 1.8 Logout (Current Session)
   */
  async logout() {
    const refreshToken = tokenManager.getRefreshToken();
    try {
      if (refreshToken) {
        await executeRequest(
          () => apiClient.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken }),
          () => Promise.resolve(null)
        );
      }
    } finally {
      tokenManager.clearSession();
    }
  },

  /**
   * 1.9 Logout All Devices
   */
  async logoutAll() {
    try {
      await executeRequest(
        () => apiClient.post(API_ENDPOINTS.AUTH.LOGOUT_ALL),
        () => Promise.resolve(null)
      );
    } finally {
      tokenManager.clearSession();
    }
  },

  /**
   * 1.10 List Active User Sessions
   */
  async listSessions() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AUTH.SESSIONS),
      () =>
        Promise.resolve([
          {
            sessionId: 'ses_current_44a3',
            ipAddress: '127.0.0.1',
            userAgent: navigator.userAgent,
            createdAt: new Date().toISOString(),
            lastActivity: new Date().toISOString(),
            currentSession: true
          }
        ])
    );
  },

  /**
   * 1.11 Revoke Specific Session
   * @param {string} sessionId
   */
  async revokeSession(sessionId) {
    return executeRequest(
      () => apiClient.delete(API_ENDPOINTS.AUTH.REVOKE_SESSION(sessionId)),
      () => Promise.resolve(null)
    );
  },

  /**
   * 1.12 Forgot Password Request
   * @param {string} email
   */
  async forgotPassword(email) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email }),
      () => Promise.resolve(null)
    );
  },

  /**
   * 1.13 Reset Password with Token
   * @param {{ token: string, newPassword: string }} payload
   */
  async resetPassword(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload),
      () => Promise.resolve(null)
    );
  },

  /**
   * 1.14 Initiate MFA Setup (QR Code)
   */
  async initiateMfaSetup() {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.MFA_SETUP),
      () =>
        Promise.resolve({
          secret: 'JBSWY3DPEHPK3PXP',
          qrCodeUri: 'otpauth://totp/RailConnect:user@railconnect.io?secret=JBSWY3DPEHPK3PXP&issuer=RailConnect'
        })
    );
  },

  /**
   * 1.15 Confirm & Enable MFA
   * @param {string} totpCode
   */
  async confirmMfa(totpCode) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.MFA_CONFIRM, { totpCode }),
      () => Promise.resolve(['a1b2-c3d4', 'e5f6-g7h8', 'i9j0-k1l2', 'm3n4-o5p6'])
    );
  },

  /**
   * 1.16 Disable MFA
   * @param {{ password: string, code: string }} payload
   */
  async disableMfa(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AUTH.MFA_DISABLE, payload),
      () => Promise.resolve(null)
    );
  }
};

export default authService;
