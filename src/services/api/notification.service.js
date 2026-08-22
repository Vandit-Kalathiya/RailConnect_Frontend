/**
 * 6. Notification & Device Token Service (/api/v1/notifications)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { mockFallback } from '../http/mockFallback.js';

export const notificationService = {
  /**
   * 6.1 Get User Notification Inbox (Paginated)
   * @param {number} [page=0]
   * @param {number} [size=10]
   */
  async getInbox(page = 0, size = 10) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.NOTIFICATIONS.INBOX, { params: { page, size } }),
      () => mockFallback.getNotifications(page, size)
    );
  },

  /**
   * 6.2 Mark Notification as Read
   * @param {string} notificationId
   */
  async markAsRead(notificationId) {
    return executeRequest(
      () => apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId)),
      () => mockFallback.markNotificationRead(notificationId)
    );
  },

  /**
   * 6.3 Register Mobile Push / FCM / WebPush Device Token
   * @param {{ deviceToken: string, deviceType?: 'WEB_PUSH' | 'IOS' | 'ANDROID' }} payload
   */
  async registerDeviceToken(payload) {
    const body = {
      deviceToken: payload.deviceToken,
      deviceType: payload.deviceType || 'WEB_PUSH'
    };

    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.NOTIFICATIONS.DEVICE_TOKEN, body),
      () => Promise.resolve(null)
    );
  }
};

export default notificationService;
