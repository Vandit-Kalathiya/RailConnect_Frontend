import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_NOTIFICATIONS } from '../data/mockData.js';
import { notificationService } from '../services/api/notification.service.js';
import { wsChannels } from '../services/websocket/wsChannels.js';
import { wsService } from '../services/websocket/stompClient.js';
import { useAuth } from './AuthContext.jsx';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const showToast = useCallback((type, title, description = '') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast = { id, type, title, description };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      removeToast(id);
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch initial notifications inbox from REST service — only when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    const loadInbox = async () => {
      setIsLoading(true);
      try {
        const response = await notificationService.getInbox(0, 20);
        if (response && response.content && response.content.length > 0) {
          setNotifications(response.content);
        }
      } catch (e) {
        // Silently fall back to mock data — backend may not be running
      } finally {
        setIsLoading(false);
      }
    };

    loadInbox();
  }, [isAuthenticated]);

  // Subscribe to real-time WebSocket notifications & alerts — only when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    // Connect WebSocket
    wsService.connect();

    // 1. Subscribe to private user notifications queue (/user/queue/notifications)
    const subUserNotifId = wsChannels.subscribeToUserNotifications((msg) => {
      const formatted = {
        id: msg.id || `notif_${Date.now()}`,
        title: msg.title || 'Live Notification',
        message: msg.message || '',
        timestamp: 'Just now',
        read: false,
        priority: msg.priority || 'NORMAL',
        type: msg.channel || 'IN_APP',
        metadata: msg.metadata
      };
      setNotifications((prev) => [formatted, ...prev]);
      showToast('success', formatted.title, formatted.message);
    });

    // 2. Subscribe to public broadcast alerts (/topic/alerts)
    const subAlertsId = wsChannels.subscribeToAlerts((alert) => {
      const formatted = {
        id: alert.id || `alert_${Date.now()}`,
        title: alert.title || 'Platform Alert',
        message: alert.message || '',
        timestamp: 'Just now',
        read: false,
        priority: 'HIGH',
        type: 'ALERT'
      };
      setNotifications((prev) => [formatted, ...prev]);
      showToast('warning', `⚠️ ${formatted.title}`, formatted.message);
    });

    return () => {
      wsService.unsubscribe(subUserNotifId);
      wsService.unsubscribe(subAlertsId);
    };
  }, [isAuthenticated, showToast]);

  // Clear notifications on logout
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setToasts([]);
    }
  }, [isAuthenticated]);

  const markAsRead = async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    if (!isAuthenticated) return;
    try {
      await notificationService.markAsRead(id);
    } catch {}
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addNotification = (item) => {
    const newItem = {
      ...item,
      id: `NOTIF-${Date.now()}`,
      timestamp: 'Just now',
      read: false
    };
    setNotifications((prev) => [newItem, ...prev]);
    showToast(
      item.priority === 'HIGH' ? 'warning' : 'info',
      item.title,
      item.message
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
