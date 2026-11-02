import { formatNotificationItem } from './notificationModel.js';
import { NotificationContext } from './useNotification.js';
import { useState, useEffect, useCallback, useRef } from "react";
import { notificationService } from '../services/api/notification.service.js';
import { wsChannels } from '../services/websocket/wsChannels.js';
import { wsService } from '../services/websocket/stompClient.js';
import { useAuth } from "./useAuth.js";
import confetti from 'canvas-confetti';
import { toast } from '../utils/toast.js';

/** Cap on in-memory notifications. The drawer is a recent-activity view, not an archive. */
const MAX_IN_MEMORY_NOTIFICATIONS = 200;

/** Backstop polling interval (ms) used only while the socket is down. */
const FALLBACK_POLL_INTERVAL_MS = 30000;

/**
 * Unwraps the several shapes the inbox/sync endpoints can return.
 *
 * The API client unwraps the ApiResponse envelope, but a page may arrive as a Spring Page,
 * a bare array, or a nested `data` wrapper depending on the path taken. Normalizing in one
 * place keeps that uncertainty out of the state logic.
 */
const extractList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.content)) return response.content;
  if (Array.isArray(response?.data?.content)) return response.data.content;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();

  /**
   * Remount key — deliberately STABLE for the lifetime of a session.
   *
   * This key must never change while the user stays signed in. It previously fell back through
   * `user?.id || user?.email || 'signed-in'`, which meant that any change to the user object
   * (the profile refetch in AuthContext, or a login response without a userId that fell back to
   * a `usr_<timestamp>` id) changed the key and remounted this subtree — wiping every
   * notification that had arrived over the WebSocket. The bell badge kept the count from the
   * render before the remount while the drawer showed the reset empty list, so live
   * notifications only reappeared after a full page refresh.
   *
   * Keying on the auth state alone gives exactly the two remounts we want: sign-in and sign-out.
   * Per-user identity isolation is handled by the state itself, not by the key.
   */
  return <NotificationState key={isAuthenticated ? 'authenticated' : 'guest'}>{children}</NotificationState>;
}

const NotificationState = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  // Pure dynamic real-time state — NO dummy/mock notifications
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  /**
   * Highest notification timestamp we have observed. This is the gap-recovery cursor:
   * on reconnect we ask the server for everything created after it.
   */
  const lastSeenTimestampRef = useRef(null);

  /**
   * Timestamp of the most recent syncFromServer call to prevent spamming the backend.
   */
  const lastSyncTimeRef = useRef(0);

  /**
   * Guards against the double-fetch that would otherwise happen because the initial inbox
   * load and the socket's first connect both want to sync.
   */
  const syncInFlightRef = useRef(false);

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

  // Dynamic Toast Dispatcher
  const handleIncomingNotification = useCallback((notification, formatted) => {
    const eventType = notification?.eventType || formatted?.category || '';
    const displayTitle = formatted?.title || notification?.title || notification?.subject || 'RailConnect Alert';
    const displayMsg = formatted?.message || '';

    // Check if this is a login security notice
    const lowerTitle = displayTitle.toLowerCase();
    const isLoginNotification =
      eventType === 'LOGIN_SUCCEEDED' ||
      eventType === 'USER_LOGGED_IN' ||
      lowerTitle.includes('login successful') ||
      lowerTitle.includes('signed in');

    // On login, user is already active. Suppress noisy floating toast on every login
    // (the audit notification remains properly saved in the Notification Drawer / Inbox).
    if (isLoginNotification) {
      return;
    }

    switch (eventType) {
      case 'USER_LOGGED_OUT':
        showToast('info', 'Session Ended', 'Logged out successfully');
        break;
      case 'BookingConfirmed':
      case 'BOOKING_CONFIRMED':
        try {
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        } catch {
          // fallback if canvas not available
        }
        showToast('success', 'Booking Confirmed!', `PNR: ${notification?.pnr || notification?.id || 'Confirmed'}. Ticket issued.`);
        break;
      case 'DepartureReminder':
      case 'DEPARTURE_REMINDER':
        showToast(
          'warning',
          'Departure Reminder',
          displayMsg || notification?.message || `Your train departs in ${notification?.hours || 'a few'} hours! Platform: ${notification?.platform || '1'}`
        );
        break;
      case 'BookingCancelled':
      case 'BOOKING_CANCELLED':
        showToast(
          'error',
          'Booking Cancelled',
          displayMsg || notification?.message || `PNR: ${notification?.pnr || ''} cancelled. Refund of ₹${notification?.refundAmount || notification?.amount || '0.00'} initiated.`
        );
        break;
      case 'PaymentSucceeded':
      case 'PAYMENT_COMPLETED':
        showToast('success', 'Payment Successful', `Payment Receipt received for amount ₹${notification?.amount || '0.00'}`);
        break;
      default:
        if (displayTitle || displayMsg) {
          showToast('info', displayTitle, displayMsg);
        }
        break;
    }
  }, [showToast]);

  /**
   * Merges a batch of notifications into state.
   *
   * Deduplicates by id AND by (title, message) because the same logical notification can
   * arrive over both the WebSocket and a REST sync, and because the backend generates an id
   * per stored row while a realtime frame may carry a different one.
   *
   * Sorted newest-first on insert so the drawer order is stable regardless of arrival order.
   */
  /**
   * Merges a batch of notifications into state, deduplicating by identity.
   *
   * Deduplication is deliberately IDENTITY-based, never content-based. The booking flow emits
   * two legitimately distinct frames for a single booking — a raw BOOKING_UPDATE event and the
   * persisted BOOKING_CONFIRMATION notification — which can carry identical title and message
   * text. Collapsing them on rendered text silently swallowed one of the two, which is exactly
   * why the badge and the drawer disagreed.
   *
   * Ephemeral realtime frames are keyed by their stable envelope eventId; persisted rows are
   * keyed by their server id. The two namespaces never collide, so a frame and its durable row
   * can coexist, while a genuine redelivery of the same frame is still suppressed.
   */
const parseSortTimestamp = (item) => {
  if (!item) return 0;
  if (item.createdAt) {
    const t = new Date(item.createdAt).getTime();
    if (!Number.isNaN(t) && t > 0) return t;
  }
  if (item.timestamp) {
    const t = new Date(item.timestamp).getTime();
    if (!Number.isNaN(t) && t > 0) return t;
  }
  return 0;
};

  /**
   * Merges a batch of notifications into state, deduplicating by identity and semantic signature,
   * and sorting newest-first so new real-time notifications are immediately visible at the top.
   */
  const mergeNotifications = useCallback((incoming) => {
    if (!incoming || incoming.length === 0) return;

    setNotifications((prev) => {
      const byKey = new Map(prev.map((n) => [n.dedupeKey || n.id, n]));
      let changed = false;

      incoming.forEach((item) => {
        if (!item) return;
        const key = item.dedupeKey || item.id;

        const existing = byKey.get(key);
        if (existing) {
          // Same notification seen again: adopt the server id if we now have one (it is what
          // mark-as-read needs) and refresh the read flag if the server knows better.
          const preferServerId = existing.isEphemeral && !item.isEphemeral && existing.id !== item.id;
          if (existing.read !== item.read || preferServerId) {
            byKey.set(key, {
              ...existing,
              ...(preferServerId ? { id: item.id, isEphemeral: false } : {}),
              read: item.read
            });
            changed = true;
          }
          return;
        }

        // Semantic deduplication: Collapse duplicate notifications representing the exact same event
        // (e.g. multiple Booking Confirmations emitted for the same PNR or identical notifications within 24h)
        const existingDuplicate = Array.from(byKey.values()).find((n) => {
          if (!n || !n.title || !item.title) return false;
          const titleMatches = n.title.trim().toLowerCase() === item.title.trim().toLowerCase();
          if (!titleMatches) return false;

          // If title contains a specific PNR, same title means it is the exact same booking event
          if (n.title.toUpperCase().includes('PNR:')) return true;

          // If identical message within 24 hours, collapse as duplicate
          if (n.message && item.message && n.message.trim() === item.message.trim()) {
            const timeDiff = Math.abs(parseSortTimestamp(n) - parseSortTimestamp(item));
            return timeDiff < 86400000;
          }
          return false;
        });

        if (existingDuplicate) {
          const existingKey = existingDuplicate.dedupeKey || existingDuplicate.id;
          const existingTime = parseSortTimestamp(existingDuplicate);
          const incomingTime = parseSortTimestamp(item);

          if (incomingTime >= existingTime) {
            byKey.delete(existingKey);
            byKey.set(key, {
              ...item,
              read: existingDuplicate.read && item.read
            });
          } else {
            if (item.read && !existingDuplicate.read) {
              byKey.set(existingKey, { ...existingDuplicate, read: true });
            }
          }
          changed = true;
          return;
        }

        byKey.set(key, item);
        changed = true;
      });

      if (!changed) return prev;

      // Sort strictly newest-first so new real-time items always appear at the top of the drawer
      const merged = Array.from(byKey.values())
        .sort((a, b) => {
          const diff = parseSortTimestamp(b) - parseSortTimestamp(a);
          if (diff !== 0) return diff;
          return String(b.dedupeKey || b.id || '').localeCompare(String(a.dedupeKey || a.id || ''));
        })
        .slice(0, MAX_IN_MEMORY_NOTIFICATIONS);

      return merged;
    });
  }, []);

  /** Advances the gap-recovery cursor from a set of formatted items. */
  const advanceCursor = useCallback((items) => {
    items.forEach((item) => {
      if (!item?.createdAt) return;
      const ts = new Date(item.createdAt).getTime();
      if (Number.isNaN(ts)) return;
      const current = lastSeenTimestampRef.current ? new Date(lastSeenTimestampRef.current).getTime() : 0;
      if (ts > current) {
        lastSeenTimestampRef.current = item.createdAt;
      }
    });
  }, []);

  /**
   * Fetches the inbox and everything missed since our cursor, then merges.
   *
   * Used on mount and on every WebSocket (re)connect. This is the correctness backstop that
   * makes losing the socket harmless: any notification published while we were disconnected
   * is recovered here instead of being lost until the user manually refreshes.
   *
   * Throttled to at most once per 4 seconds unless explicitly forced to prevent request storms.
   */
  const syncFromServer = useCallback(async (force = false) => {
    if (!isAuthenticated) return;
    if (syncInFlightRef.current) return;

    const now = Date.now();
    if (!force && (now - lastSyncTimeRef.current < 4000)) {
      return;
    }
    lastSyncTimeRef.current = now;
    syncInFlightRef.current = true;

    try {
      const cursor = lastSeenTimestampRef.current;

      // First load has no cursor: pull the recent inbox window.
      const response = cursor
        ? await notificationService.syncSince(cursor, 100)
        : await notificationService.getInbox(0, 50);

      const raw = extractList(response);
      if (raw.length === 0) return;

      const formatted = raw.map(formatNotificationItem).filter(Boolean);
      if (formatted.length === 0) return;

      advanceCursor(formatted);
      mergeNotifications(formatted);
    } catch {
      // A failed sync must not blank the drawer; keep whatever we already have.
    } finally {
      syncInFlightRef.current = false;
    }
  }, [isAuthenticated, advanceCursor, mergeNotifications]);

  // Initial inbox load — runs once per authenticated identity.
  // The provider is keyed on identity, so logout remounts this component with empty state;
  // there is no need to clear notifications here.
  useEffect(() => {
    if (!isAuthenticated) {
      lastSeenTimestampRef.current = null;
      return;
    }

    let cancelled = false;

    // Deferred into a microtask: setting the loading flag synchronously inside the effect
    // body would trigger a cascading render on mount.
    const load = async () => {
      await Promise.resolve();
      if (cancelled) return;
      setIsLoading(true);
      try {
        await syncFromServer();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, syncFromServer]);

  // Severity mapping helper for Insight service payloads
  const severityToToastType = useCallback((severity) => {
    const s = String(severity || '').toUpperCase();
    if (s === 'CRITICAL') return 'error';
    if (s === 'WARNING') return 'warning';
    if (s === 'SUCCESS') return 'success';
    return 'info';
  }, []);

  const addUniqueNotification = useCallback((formatted) => {
    if (!formatted) return;
    advanceCursor([formatted]);
    mergeNotifications([formatted]);
  }, [advanceCursor, mergeNotifications]);

  // ─── Real-time subscriptions ────────────────────────────────────────────────
  // Registered ONCE per authenticated session. The socket client replays these on every
  // reconnect, so no channel is lost when the transport drops.
  //
  // The effect depends on the resolved user ID as a PRIMITIVE rather than the `user` object.
  // Depending on the object meant every profile refetch (which replaces the object with a new
  // reference) tore down and re-registered all six subscriptions, leaving a window in which
  // frames published mid-teardown were dropped.
  const currentUserId = user?.id || user?.userId || null;

  useEffect(() => {
    if (!isAuthenticated) return;

    wsService.connect();

    // Track transport state so the UI can show live/offline and we can start a fallback poll.
    const unsubscribeConnection = wsService.onConnectionChange((connected) => {
      setIsRealtimeConnected(connected);
      if (connected) {
        // Reconnected: recover anything published while we were away.
        syncFromServer();
      }
    });

    // 0. Private user booking & departure alerts topic (/topic/user/{userId}/booking) - Section 7.A
    let subUserBookingId = null;
    if (currentUserId) {
      subUserBookingId = wsChannels.subscribeToUserBookingTopic(currentUserId, (frame) => {
        // This topic carries raw booking events (no persisted row), so identity comes from the
        // envelope. Falling back to a synthetic key keeps it stable across a redelivery while
        // still being distinguishable from the persisted BOOKING_CONFIRMATION notification.
        const bookingEvent = frame?.payload ?? frame;
        const syntheticKey = frame?.eventId
          ? `bkg_${frame.eventId}`
          : `bkg_${bookingEvent.pnr || ''}_${bookingEvent.eventType || ''}`;

        const formatted = formatNotificationItem({
          ...bookingEvent,
          syntheticId: syntheticKey,
          title: bookingEvent.title || (bookingEvent.eventType === 'DepartureReminder' ? 'Train Departure Alert' : 'Booking Notification'),
          message: bookingEvent.message || (bookingEvent.eventType === 'BookingConfirmed' ? `PNR ${bookingEvent.pnr || ''} confirmed.` : 'Booking status updated.'),
          category: 'BOOKING',
          createdAt: bookingEvent.timestamp || bookingEvent.createdAt || frame?.occurredAt || new Date().toISOString(),
          read: false
        });
        if (formatted) {
          addUniqueNotification(formatted);
          handleIncomingNotification(bookingEvent, formatted);
        }
      });
    }

    // 1. Private user queue (/user/queue/notifications)
    const subUserNotifId = wsChannels.subscribeToUserNotifications((msg) => {
      // Frames arrive wrapped in a RealtimeEnvelope; unwrap so the formatter sees the payload
      // fields (title/content/createdAt) at the top level. The envelope's eventId is forwarded
      // so an ephemeral frame has a stable identity for dedupe and gap detection.
      const payload = msg?.payload ?? msg;
      const formatted = formatNotificationItem({
        ...payload,
        eventId: msg?.eventId || payload?.eventId,
        syntheticId: payload?.id ? null : (msg?.eventId ? null : `ws_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
        eventType: payload?.eventType || msg?.eventType,
        createdAt: payload?.createdAt || msg?.occurredAt || new Date().toISOString()
      });
      if (formatted) {
        addUniqueNotification(formatted);
        handleIncomingNotification(payload, formatted);
      }
    });

    // 2. System-wide announcements (/topic/announcements)
    const subAnnounceId = wsChannels.subscribeToAnnouncements((frame) => {
      const announcement = frame?.payload ?? frame;
      const formatted = formatNotificationItem({
        ...announcement,
        eventId: frame?.eventId,
        syntheticId: announcement.id ? null : `ann_${announcement.title || ''}`,
        title: announcement.title || 'Platform Announcement',
        message: announcement.message || announcement.content || '',
        category: 'ANNOUNCEMENT',
        createdAt: announcement.createdAt || frame?.occurredAt || new Date().toISOString(),
        read: false
      });
      if (formatted) {
        addUniqueNotification(formatted);
        showToast('info', `📢 ${formatted.title}`, formatted.message);
      }
    });

    // 3. Public broadcast alerts (/topic/alerts)
    const subAlertsId = wsChannels.subscribeToAlerts((frame) => {
      const alert = frame?.payload ?? frame;
      const formatted = formatNotificationItem({
        ...alert,
        eventId: frame?.eventId,
        syntheticId: alert.id ? null : `alert_${alert.title || ''}`,
        title: alert.title || 'Platform Alert',
        message: alert.message || '',
        priority: 'HIGH',
        category: 'ALERT',
        createdAt: alert.createdAt || frame?.occurredAt || new Date().toISOString(),
        read: false
      });
      if (formatted) {
        addUniqueNotification(formatted);
        showToast('warning', `⚠️ ${formatted.title}`, formatted.message);
      }
    });

    // 4. Private user insights stream (/user/queue/insights) - Section 8.2
    const subUserInsightsId = wsChannels.subscribeToUserInsights((frame) => {
      const insight = frame?.payload ?? frame;
      const formatted = formatNotificationItem({
        ...insight,
        eventId: frame?.eventId,
        syntheticId: (insight.insightId || insight.id) ? null : `insight_${insight.title || insight.subject || ''}`,
        title: insight.title || insight.subject || 'Travel Intelligence Insight',
        message: insight.summary || insight.message || insight.body || '',
        category: (insight.category || insight.type || 'DELAY_IMPACT').toUpperCase(),
        eventType: insight.type || insight.category,
        priority: insight.severity === 'CRITICAL' ? 'HIGH' : 'NORMAL',
        createdAt: insight.createdAt || frame?.occurredAt || new Date().toISOString(),
        read: false
      });
      if (formatted) {
        addUniqueNotification(formatted);
        showToast(severityToToastType(insight.severity), formatted.title, formatted.message);
      }
    });

    // 5. Public system-wide broadcast insights (/topic/insights) - Section 8.2
    const subTopicInsightsId = wsChannels.subscribeToInsightBroadcasts((frame) => {
      const insight = frame?.payload ?? frame;
      const formatted = formatNotificationItem({
        ...insight,
        eventId: frame?.eventId,
        syntheticId: (insight.insightId || insight.id) ? null : `broadcast_insight_${insight.title || ''}`,
        title: insight.title || 'Network Operational Advisory',
        message: insight.summary || insight.message || '',
        category: (insight.category || insight.type || 'INSIGHT_BROADCAST').toUpperCase(),
        priority: insight.severity === 'CRITICAL' ? 'HIGH' : 'NORMAL',
        createdAt: insight.createdAt || frame?.occurredAt || new Date().toISOString(),
        read: false
      });
      if (formatted) {
        addUniqueNotification(formatted);
        showToast(severityToToastType(insight.severity), `💡 ${formatted.title}`, formatted.message);
      }
    });

    return () => {
      unsubscribeConnection();
      if (subUserBookingId) wsService.unsubscribe(subUserBookingId);
      wsService.unsubscribe(subUserNotifId);
      wsService.unsubscribe(subAnnounceId);
      wsService.unsubscribe(subAlertsId);
      wsService.unsubscribe(subUserInsightsId);
      wsService.unsubscribe(subTopicInsightsId);
    };
  }, [isAuthenticated, currentUserId, handleIncomingNotification, showToast, severityToToastType, addUniqueNotification, syncFromServer]);

  /**
   * Fallback poll while the socket is down.
   *
   * A persistent connection can be blocked by a corporate proxy or a restrictive network even
   * when the REST API works. Polling only in that degraded state keeps notifications flowing
   * without paying the cost of polling when the socket is healthy.
   */
  useEffect(() => {
    if (!isAuthenticated || isRealtimeConnected) return;

    const intervalId = setInterval(() => {
      syncFromServer();
    }, FALLBACK_POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [isAuthenticated, isRealtimeConnected, syncFromServer]);

  /**
   * Catch up when the tab becomes visible again.
   *
   * Background tabs have their timers throttled and sockets may be dropped by the browser,
   * so a notification delivered while the user was on another tab would otherwise only appear
   * after a manual refresh — exactly the bug this fixes.
   */
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        // Re-establish the socket if the browser killed it, then reconcile.
        wsService.connect();
        syncFromServer();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
    };
  }, [isAuthenticated, syncFromServer]);

  // ─── Production Lifecycle Operations with Optimistic State + Backend Sync ────
  //
  // Ephemeral realtime frames (raw booking/insight events with no persisted row) have no
  // server-side counterpart, so mutating them via the REST API would 404. They are still
  // updated locally so the drawer stays consistent, but the network call is skipped.

  /** @returns {boolean} whether the given item id refers to a persisted notification. */
  const isPersisted = useCallback((id) => {
    const item = notifications.find((n) => n.id === id);
    return Boolean(item) && !item.isEphemeral;
  }, [notifications]);

  const markAsRead = async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

    if (!isAuthenticated || !isPersisted(id)) return;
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

    if (!isAuthenticated || !isPersisted(id)) return;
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

  /**
   * Adds a locally-originated notification (not delivered by the server).
   *
   * A synthetic identity is assigned because callers construct these inline with no server id.
   * Without one the formatter would reject the item, since an identity-less notification cannot
   * be deduplicated or acted upon.
   */
  const addNotification = (item) => {
    const formatted = formatNotificationItem({
      ...item,
      syntheticId: item?.id ? null : `local_${item?.title || ''}_${item?.createdAt || Date.now()}`
    });
    if (!formatted) return;

    addUniqueNotification(formatted);
    showToast(
      formatted.priority === 'HIGH' ? 'warning' : 'info',
      formatted.title,
      formatted.message
    );
  };

  /** Manual resync, exposed so the UI can offer a refresh affordance. */
  const refresh = useCallback(async () => {
    lastSeenTimestampRef.current = null;
    await syncFromServer(true);
  }, [syncFromServer]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toasts,
        isLoading,
        isRealtimeConnected,
        showToast,
        removeToast,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearReadNotifications,
        clearAll,
        addNotification,
        refresh,
        syncFromServer
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
