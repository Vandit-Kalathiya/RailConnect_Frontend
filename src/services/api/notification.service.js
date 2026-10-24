/**
 * 6. Notification & Device Token Service (/api/v1/notifications)
 * Maps to backend NotificationController with full RBAC & lifecycle endpoints.
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

export const notificationService = {
  /**
   * 6.1 Get User Notification Inbox (Paginated)
   * @param {number} [page=0]
   * @param {number} [size=20]
   */
  async getInbox(page = 0, size = 20) {
    try {
      return await executeRequest(() => apiClient.get(API_ENDPOINTS.NOTIFICATIONS.INBOX, { params: { page, size } }));
    } catch {
      return { content: [], totalElements: 0, totalPages: 0, page, size };
    }
  },

  /**
   * 6.2 Get Unread Notification Count
   */
  async getUnreadCount() {
    try {
      return await executeRequest(() => apiClient.get(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT));
    } catch {
      return { unreadCount: 0 };
    }
  },

  /**
   * 6.2b Gap recovery — notifications created after the client's cursor.
   *
   * Called on every WebSocket (re)connect. This is what makes a dropped socket harmless:
   * anything published while offline is recovered here rather than being lost until the
   * user manually refreshes the page.
   *
   * @param {string} since - ISO-8601 timestamp of the newest notification already held
   * @param {number} [limit=100]
   */
  async syncSince(since, limit = 100) {
    try {
      return await executeRequest(() =>
        apiClient.get(API_ENDPOINTS.NOTIFICATIONS.SYNC, { params: { since, limit } })
      );
    } catch {
      return [];
    }
  },

  /**
   * 6.3 Mark Single Notification as Read
   * @param {string} notificationId
   */
  async markAsRead(notificationId) {
    return executeRequest(() => apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId)));
  },

  /**
   * 6.4 Mark All User Notifications as Read
   */
  async markAllAsRead() {
    return executeRequest(() => apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ));
  },

  /**
   * 6.5 Clear / Delete All Read Notifications
   */
  async clearReadNotifications() {
    return executeRequest(() => apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.CLEAR_READ));
  },

  /**
   * 6.6 Clear / Delete All Notifications
   */
  async clearAllNotifications() {
    return executeRequest(() => apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.CLEAR_ALL));
  },

  /**
   * 6.7 Delete Individual Notification
   * @param {string} notificationId
   */
  async deleteNotification(notificationId) {
    return executeRequest(() => apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.DELETE(notificationId)));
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

    return executeRequest(() => apiClient.post(API_ENDPOINTS.NOTIFICATIONS.DEVICE_TOKEN, body));
  }
};

export default notificationService;
