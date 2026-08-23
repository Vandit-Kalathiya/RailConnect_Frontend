/**
 * 6. Notification & Device Token Service (/api/v1/notifications)
 * Maps to backend NotificationController with full RBAC & lifecycle endpoints.
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { mockFallback } from '../http/mockFallback.js';

export const notificationService = {
  /**
   * 6.1 Get User Notification Inbox (Paginated)
   * @param {number} [page=0]
   * @param {number} [size=20]
   */
  async getInbox(page = 0, size = 20) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.NOTIFICATIONS.INBOX, { params: { page, size } }),
      () => mockFallback.getNotifications(page, size)
    );
  },

  /**
   * 6.2 Get Unread Notification Count
   */
  async getUnreadCount() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT),
      () => Promise.resolve({ unreadCount: 0 })
    );
  },

  /**
   * 6.3 Mark Single Notification as Read
   * @param {string} notificationId
   */
  async markAsRead(notificationId) {
    return executeRequest(
      () => apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId)),
      () => mockFallback.markNotificationRead(notificationId)
    );
  },

  /**
   * 6.4 Mark All User Notifications as Read
   */
  async markAllAsRead() {
    return executeRequest(
      () => apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ),
      () => Promise.resolve({ updatedCount: 0 })
    );
  },

  /**
   * 6.5 Clear / Delete All Read Notifications
   */
  async clearReadNotifications() {
    return executeRequest(
      () => apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.CLEAR_READ),
      () => Promise.resolve({ deletedCount: 0 })
    );
  },

  /**
   * 6.6 Clear / Delete All Notifications
   */
  async clearAllNotifications() {
    return executeRequest(
      () => apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.CLEAR_ALL),
      () => Promise.resolve({ deletedCount: 0 })
    );
  },

  /**
   * 6.7 Delete Individual Notification
   * @param {string} notificationId
   */
  async deleteNotification(notificationId) {
    return executeRequest(
      () => apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.DELETE(notificationId)),
      () => Promise.resolve(null)
    );
  },

  /**
   * 6.8 Register Mobile Push / FCM / WebPush Device Token
   * @param {{ deviceToken: string, deviceType?: 'WEB_PUSH' | 'IOS' | 'ANDROID' }} payload
   */
  async registerDeviceToken(payload) {
    const body = {
      deviceToken: payload.deviceToken || payload.token,
      deviceType: payload.deviceType || payload.platform || 'WEB_PUSH'
    };

    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.NOTIFICATIONS.DEVICE_TOKEN, body),
      () => Promise.resolve(null)
    );
  }
};

export default notificationService;
