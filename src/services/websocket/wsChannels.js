/**
 * WebSocket Channels & Subscription Helpers
 * Maps to Section 5: Real-Time WebSocket & STOMP Integration channels
 */

import { wsService } from './stompClient.js';

export const WS_CHANNELS = {
  // Private User Queues & Topics (Section 7.A)
  USER_NOTIFICATIONS: '/user/queue/notifications',
  USER_BOOKINGS: '/user/queue/bookings',
  USER_BOOKING_TOPIC: (userId) => `/topic/user/${userId}/booking`,
  USER_PAYMENTS: '/user/queue/payments',
  USER_INSIGHTS: '/user/queue/insights',

  // Public Broadcast Topics
  TOPIC_ANNOUNCEMENTS: '/topic/announcements',
  TOPIC_ALERTS: '/topic/alerts',
  TOPIC_TRAIN_UPDATES: '/topic/train-updates',
  TOPIC_TRAIN: (trainNumber) => `/topic/trains/${trainNumber}`,
  TOPIC_INSIGHTS: '/topic/insights'
};

export const wsChannels = {
  /**
   * Subscribe to Private User Notifications (/user/queue/notifications)
   * @param {(notification: any) => void} callback
   * @returns {string} subId
   */
  subscribeToUserNotifications(callback) {
    return wsService.subscribe(WS_CHANNELS.USER_NOTIFICATIONS, callback);
  },

  /**
   * Subscribe to Private Booking Events (/user/queue/bookings)
   * @param {(booking: any) => void} callback
   * @returns {string} subId
   */
  subscribeToUserBookings(callback) {
    return wsService.subscribe(WS_CHANNELS.USER_BOOKINGS, callback);
  },

  /**
   * Subscribe to Private User Booking & Departure Alert Topic (/topic/user/{userId}/booking)
   * Section 7.A: Notification & Departure Alert Channel
   * @param {string} userId
   * @param {(payload: any) => void} callback
   * @returns {string} subId
   */
  subscribeToUserBookingTopic(userId, callback) {
    if (!userId) return null;
    return wsService.subscribe(WS_CHANNELS.USER_BOOKING_TOPIC(userId), callback);
  },

  /**
   * Subscribe to Private Payment Updates (/user/queue/payments)
   * @param {(payment: any) => void} callback
   * @returns {string} subId
   */
  subscribeToUserPayments(callback) {
    return wsService.subscribe(WS_CHANNELS.USER_PAYMENTS, callback);
  },

  /**
   * Subscribe to System Alerts & Advisories (/topic/alerts)
   * @param {(alert: any) => void} callback
   * @returns {string} subId
   */
  subscribeToAlerts(callback) {
    return wsService.subscribe(WS_CHANNELS.TOPIC_ALERTS, callback);
  },

  /**
   * Subscribe to Live Train Location & Delay Updates (/topic/trains/{trainNumber})
   * @param {string} trainNumber
   * @param {(update: any) => void} callback
   * @returns {string} subId
   */
  subscribeToTrain(trainNumber, callback) {
    return wsService.subscribe(WS_CHANNELS.TOPIC_TRAIN(trainNumber), callback);
  },

  /**
   * Subscribe to Platform Announcements (/topic/announcements)
   * @param {(announcement: any) => void} callback
   * @returns {string} subId
   */
  subscribeToAnnouncements(callback) {
    return wsService.subscribe(WS_CHANNELS.TOPIC_ANNOUNCEMENTS, callback);
  },

  /**
   * Subscribe to Private User Insights & Recommendations (/user/queue/insights)
   * @param {(insight: any) => void} callback
   * @returns {string} subId
   */
  subscribeToUserInsights(callback) {
    return wsService.subscribe(WS_CHANNELS.USER_INSIGHTS, callback);
  },

  /**
   * Subscribe to System-Wide Broadcast Insights (/topic/insights)
   * @param {(insight: any) => void} callback
   * @returns {string} subId
   */
  subscribeToInsightBroadcasts(callback) {
    return wsService.subscribe(WS_CHANNELS.TOPIC_INSIGHTS, callback);
  }
};

export default wsChannels;
