import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notificationService } from '../services/api/notification.service.js';
import { wsChannels } from '../services/websocket/wsChannels.js';
import { wsService } from '../services/websocket/stompClient.js';
import { useAuth } from './AuthContext.jsx';
import { parseNotificationContent } from '../utils/notificationParser.js';

import { toast } from '../utils/toast.js';

const NotificationContext = createContext(null);

// Helper to normalize and sanitize raw notification payloads from REST/WebSocket/Email templates
export const formatNotificationItem = (item) => {
  if (!item || (typeof item !== 'object')) return null;

  let timeStr = item.timestamp;
  if (!timeStr && item.createdAt) {
    try {
      const diffMs = Date.now() - new Date(item.createdAt).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) timeStr = 'Just now';
      else if (diffMins < 60) timeStr = `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
      else if (diffMins < 1440) timeStr = `${Math.floor(diffMins / 60)} hr${Math.floor(diffMins / 60) > 1 ? 's' : ''} ago`;
      else timeStr = new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      timeStr = 'Recent';
    }
  }

  const title = (item.title || item.subject || 'Travel Update').trim();
  const rawBody = item.content || item.message || item.body || '';

  // Parse and strip HTML email boilerplate
  const parsed = parseNotificationContent(rawBody, title, item.metadata);

  // Filter out blank ghost notifications
  if (!title && !parsed.cleanMessage) {
    return null;
  }

  return {
    id: item.id || `notif_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    title,
    message: parsed.cleanMessage,
    actionUrl: parsed.actionUrl,
    actionLabel: parsed.actionLabel,
    token: parsed.extractedToken,
    timestamp: timeStr || 'Just now',
    category: (item.category || item.channel || item.templateName || item.eventType || 'JOURNEY').toUpperCase(),
    priority: item.priority || 'NORMAL',
    read: Boolean(item.read ?? item.isRead ?? false)
  };
};

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  // Pure dynamic real-time state — NO dummy/mock notifications
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((type, title, description = '') => {
    toast.show(type, title, description);
  }, []);

  // Listen to Global Toast Emitter
  useEffect(() => {
    const unsub = toast.subscribe((newToast) => {
      setToasts((prev) => [...prev, newToast]);
      setTimeout(() => {
        removeToast(newToast.id);
      }, 5000);
    });
    return unsub;
  }, [removeToast]);

  // Dynamic Toast Dispatcher (Section 2.3)
  const handleIncomingNotification = useCallback((notification) => {
    const { eventType, subject, title, content, message, pnr, amount } = notification;
    const displayTitle = title || subject || 'RailConnect Alert';
    const displayMsg = message || content || '';

    switch (eventType) {
      case 'USER_LOGGED_OUT':
        showToast('info', 'Session Ended', 'Logged out successfully');
        break;
      case 'LOGIN_SUCCEEDED':
        showToast('success', 'Authentication Successful', displayMsg || 'Welcome back to RailConnect!');
        break;
      case 'BookingConfirmed':
      case 'BOOKING_CONFIRMED':
        showToast('success', 'Booking Confirmed!', `PNR: ${pnr || notification.id || 'Confirmed'}`);
        break;
      case 'PaymentSucceeded':
      case 'PAYMENT_COMPLETED':
        showToast('success', 'Payment Successful', `Payment Receipt received for amount ₹${amount || '0.00'}`);
        break;
      default:
        showToast('info', displayTitle, displayMsg);
        break;
    }
  }, [showToast]);

  // Fetch notifications inbox from REST service — only when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    const loadInbox = async () => {
      setIsLoading(true);
      try {
        const response = await notificationService.getInbox(0, 50);
        const rawList = Array.isArray(response)
          ? response
          : Array.isArray(response?.content)
          ? response.content
          : Array.isArray(response?.data?.content)
          ? response.data.content
          : Array.isArray(response?.data)
          ? response.data
          : [];

        if (rawList.length > 0) {
          const formatted = rawList.map(formatNotificationItem).filter(Boolean);
          setNotifications(formatted);
        } else {
          setNotifications([]);
        }
      } catch {
        setNotifications([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadInbox();
  }, [isAuthenticated]);

  // Severity mapping helper for Insight service payloads
  const severityToToastType = useCallback((severity) => {
    const s = String(severity || '').toUpperCase();
    if (s === 'CRITICAL') return 'error';
    if (s === 'WARNING') return 'warning';
    if (s === 'SUCCESS') return 'success';
    return 'info';
  }, []);

  // Subscribe to real-time WebSocket notifications & alerts — only when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    wsService.connect();

    // 1. Private user queue (/user/queue/notifications)
    const subUserNotifId = wsChannels.subscribeToUserNotifications((msg) => {
      const formatted = formatNotificationItem(msg);
      if (formatted) {
        setNotifications((prev) => [formatted, ...prev.filter((n) => n.id !== formatted.id)]);
        handleIncomingNotification(msg);
      }
    });

    // 2. System-wide announcements (/topic/announcements)
    const subAnnounceId = wsChannels.subscribeToAnnouncements((announcement) => {
      const formatted = formatNotificationItem({
        id: announcement.id || `ann_${Date.now()}`,
        title: announcement.title || 'Platform Announcement',
        message: announcement.message || announcement.content || '',
        category: 'ANNOUNCEMENT',
        read: false
      });
      if (formatted) {
        setNotifications((prev) => [formatted, ...prev.filter((n) => n.id !== formatted.id)]);
        showToast('info', `📢 ${formatted.title}`, formatted.message);
      }
    });

    // 3. Public broadcast alerts (/topic/alerts)
    const subAlertsId = wsChannels.subscribeToAlerts((alert) => {
      const formatted = formatNotificationItem({
        id: alert.id || `alert_${Date.now()}`,
        title: alert.title || 'Platform Alert',
        message: alert.message || '',
        priority: 'HIGH',
        category: 'ALERT',
        read: false
      });
      if (formatted) {
        setNotifications((prev) => [formatted, ...prev.filter((n) => n.id !== formatted.id)]);
        showToast('warning', `⚠️ ${formatted.title}`, formatted.message);
      }
    });

    // 4. Private user insights stream (/user/queue/insights) - Section 8.2
    const subUserInsightsId = wsChannels.subscribeToUserInsights((insight) => {
      const formatted = formatNotificationItem({
        id: insight.insightId || insight.id || `insight_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        title: insight.title || insight.subject || 'Travel Intelligence Insight',
        message: insight.summary || insight.message || insight.body || '',
        category: (insight.category || insight.type || 'DELAY_IMPACT').toUpperCase(),
        eventType: insight.type || insight.category,
        priority: insight.severity === 'CRITICAL' ? 'HIGH' : 'NORMAL',
        createdAt: insight.createdAt,
        read: false
      });
      if (formatted) {
        setNotifications((prev) => [formatted, ...prev.filter((n) => n.id !== formatted.id)]);
        const toastType = severityToToastType(insight.severity);
        showToast(toastType, formatted.title, formatted.message);
      }
    });

    // 5. Public system-wide broadcast insights (/topic/insights) - Section 8.2
    const subTopicInsightsId = wsChannels.subscribeToInsightBroadcasts((insight) => {
      const formatted = formatNotificationItem({
        id: insight.insightId || insight.id || `broadcast_insight_${Date.now()}`,
        title: insight.title || 'Network Operational Advisory',
        message: insight.summary || insight.message || '',
        category: (insight.category || insight.type || 'INSIGHT_BROADCAST').toUpperCase(),
        priority: insight.severity === 'CRITICAL' ? 'HIGH' : 'NORMAL',
        createdAt: insight.createdAt,
        read: false
      });
      if (formatted) {
        setNotifications((prev) => [formatted, ...prev.filter((n) => n.id !== formatted.id)]);
        const toastType = severityToToastType(insight.severity);
        showToast(toastType, `💡 ${formatted.title}`, formatted.message);
      }
    });

    return () => {
      wsService.unsubscribe(subUserNotifId);
      wsService.unsubscribe(subAnnounceId);
      wsService.unsubscribe(subAlertsId);
      wsService.unsubscribe(subUserInsightsId);
      wsService.unsubscribe(subTopicInsightsId);
    };
  }, [isAuthenticated, handleIncomingNotification, showToast, severityToToastType]);

  // Clear notifications on logout
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
    }
  }, [isAuthenticated]);

  // ─── Production Lifecycle Operations with Optimistic State + Backend Sync ────

  const markAsRead = async (id) => {
    // Optimistic UI update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

    if (!isAuthenticated) return;
    try {
      await notificationService.markAsRead(id);
    } catch {
      // Keep optimistic state
    }
  };

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    if (!isAuthenticated) return;
    try {
      await notificationService.markAllAsRead();
    } catch {
      // Keep optimistic state
    }
  };

  const deleteNotification = async (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));

    if (!isAuthenticated) return;
    try {
      await notificationService.deleteNotification(id);
    } catch {
      // Keep optimistic state
    }
  };

  const clearReadNotifications = async () => {
    setNotifications((prev) => prev.filter((n) => !n.read));

    if (!isAuthenticated) return;
    try {
      await notificationService.clearReadNotifications();
    } catch {
      // Keep optimistic state
    }
  };

  const clearAll = async () => {
    setNotifications([]);

    if (!isAuthenticated) return;
    try {
      await notificationService.clearAllNotifications();
    } catch {
      // Keep optimistic state
    }
  };

  const addNotification = (item) => {
    const formatted = formatNotificationItem(item);
    if (!formatted) return;

    setNotifications((prev) => [formatted, ...prev]);
    showToast(
      formatted.priority === 'HIGH' ? 'warning' : 'info',
      formatted.title,
      formatted.message
    );
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toasts,
        isLoading,
        showToast,
        removeToast,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearReadNotifications,
        clearAll,
        addNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within a NotificationProvider');
  return context;
};

export default NotificationContext;
