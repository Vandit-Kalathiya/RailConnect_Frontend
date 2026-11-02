import { useState, useEffect, useRef } from 'react';
import { useUI } from '../../context/useUI.js';
import { useNotification } from '../../context/useNotification.js';
import { Drawer } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Badge } from '../ui/Badge.jsx';
import {
  CheckCheck,
  Trash2,
  ShieldAlert,
  Sparkles,
  Clock,
  AlertTriangle,
  Train,
  Ticket,
  ShieldCheck,
  Inbox,
  ArrowRight,
  MailCheck,
  X,
  UserCheck,
  KeyRound,
  CreditCard,
  RefreshCw
} from 'lucide-react';

export const NotificationDrawer = () => {
  const { isNotificationDrawerOpen, setIsNotificationDrawerOpen, navigateTo } = useUI();
  const {
    notifications,
    unreadCount,
    isLoading,
    isRealtimeConnected,
    markAllAsRead,
    clearAll,
    clearReadNotifications,
    deleteNotification,
    markAsRead,
    refresh,
    syncFromServer
  } = useNotification();

  const scrollContainerRef = useRef(null);
  const prevCountRef = useRef(notifications.length);

  // Background sync whenever drawer opens to ensure zero missed updates
  useEffect(() => {
    if (isNotificationDrawerOpen) {
      syncFromServer?.();
    }
  }, [isNotificationDrawerOpen, syncFromServer]);

  // Ensure drawer scrolls to top on open
  useEffect(() => {
    if (isNotificationDrawerOpen && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [isNotificationDrawerOpen]);

  // If drawer is open and a new notification arrives in real-time, smoothly scroll to top
  useEffect(() => {
    if (isNotificationDrawerOpen && notifications.length > prevCountRef.current && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    prevCountRef.current = notifications.length;
  }, [notifications.length, isNotificationDrawerOpen]);

  // Periodic tick to dynamically update relative timestamps while drawer is open
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!isNotificationDrawerOpen) return;
    const timer = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(timer);
  }, [isNotificationDrawerOpen]);

  const formatRelativeTime = (createdAt, fallback) => {
    if (!createdAt) return fallback || 'Just now';
    try {
      const ts = new Date(createdAt).getTime();
      if (Number.isNaN(ts)) return fallback || 'Just now';
      const diffMs = Math.max(0, Date.now() - ts);
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
      if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hr${Math.floor(diffMins / 60) > 1 ? 's' : ''} ago`;
      return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return fallback || 'Just now';
    }
  };

  const getNotificationIcon = (priority, category, title = '') => {
    const cat = (category || '').toUpperCase();
    const lowerTitle = (title || '').toLowerCase();

    if (cat === 'DELAY_IMPACT') return <Clock className="w-4 h-4 text-amber-500" />;
    if (cat === 'WAITLIST_PROMOTION') return <Sparkles className="w-4 h-4 text-emerald-500" />;
    if (cat === 'ABANDONED_SEAT_HOLD') return <ShieldAlert className="w-4 h-4 text-primary" />;
    if (cat === 'POST_CANCELLATION_REBOOK') return <Train className="w-4 h-4 text-teal-600" />;
    if (cat === 'POST_JOURNEY_REVIEW' || cat === 'INSIGHT_BROADCAST') return <Sparkles className="w-4 h-4 text-amber-500" />;
    if (lowerTitle.includes('login') || cat === 'LOGIN_SUCCEEDED') return <UserCheck className="w-4 h-4 text-emerald-500" />;
    if (lowerTitle.includes('mfa') || cat === 'MFA_ENABLED') return <ShieldCheck className="w-4 h-4 text-primary" />;
    if (lowerTitle.includes('password') || cat === 'PASSWORD_CHANGED') return <KeyRound className="w-4 h-4 text-amber-500" />;
    if (priority === 'HIGH' || cat === 'ALERT') return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    if (cat === 'REFUNDS' || cat === 'PAYMENT' || lowerTitle.includes('refund') || lowerTitle.includes('payment')) {
      return <CreditCard className="w-4 h-4 text-emerald-500" />;
    }
    if (cat === 'FRAUD' || cat === 'SECURITY') return <ShieldAlert className="w-4 h-4 text-rose-500" />;
    if (lowerTitle.includes('verify') || cat === 'EMAIL') return <MailCheck className="w-4 h-4 text-primary" />;
    if (cat === 'BOOKINGS' || cat === 'TICKETS' || lowerTitle.includes('booking') || lowerTitle.includes('pnr')) {
      return <Ticket className="w-4 h-4 text-primary" />;
    }
    if (cat === 'JOURNEY' || cat === 'TRAIN' || lowerTitle.includes('platform')) {
      return <Train className="w-4 h-4 text-primary" />;
    }
    return <Clock className="w-4 h-4 text-muted-foreground" />;
  };

  const getCategoryLabel = (category, title = '') => {
    const cat = (category || '').toUpperCase();
    const lowerTitle = (title || '').toLowerCase();

    if (cat === 'DELAY_IMPACT') return 'DELAY ASSIST';
    if (cat === 'WAITLIST_PROMOTION') return 'SEAT CONFIRMED';
    if (cat === 'ABANDONED_SEAT_HOLD') return 'EXPIRING HOLD';
    if (cat === 'POST_CANCELLATION_REBOOK') return 'REBOOK';
    if (cat === 'POST_JOURNEY_REVIEW') return 'FEEDBACK';
    if (cat === 'INSIGHT_BROADCAST') return 'ADVISORY';
    if (lowerTitle.includes('login') || cat === 'LOGIN_SUCCEEDED') return 'SECURITY';
    if (lowerTitle.includes('mfa') || cat === 'MFA_ENABLED') return 'SECURITY';
    if (lowerTitle.includes('verify') || cat === 'EMAIL') return 'ACCOUNT';
    return cat || 'JOURNEY';
  };

  const getCategoryBadgeVariant = (category, title = '') => {
    const label = getCategoryLabel(category, title);
    const cat = (category || '').toUpperCase();

    if (cat === 'DELAY_IMPACT' || label === 'ALERT') return 'warning';
    if (cat === 'WAITLIST_PROMOTION' || label === 'REFUNDS' || label === 'PAYMENT' || label === 'SECURITY') return 'success';
    if (label === 'FRAUD') return 'destructive';
    if (label === 'ACCOUNT') return 'primary';
    return 'neutral';
  };

  const handleCardClick = (notif) => {
    if (!notif.read) {
      markAsRead(notif.id);
    }
  };

  const handleActionClick = (e, notif) => {
    e.stopPropagation();
    markAsRead(notif.id);
    setIsNotificationDrawerOpen(false);

    // 1. Email verification action
    const isVerification = notif.title?.toLowerCase().includes('verify') || notif.category === 'ACCOUNT';
    const token = notif.token || (notif.actionUrl && notif.actionUrl.match(/token=([a-zA-Z0-9_.-]+)/)?.[1]);

    if (isVerification && token) {
      navigateTo(`/verify-email?token=${encodeURIComponent(token)}`);
      return;
    }

    if (notif.actionUrl) {
      if (notif.actionUrl.includes('verify-email') || notif.actionUrl.includes('token=')) {
        const tokenMatch = notif.actionUrl.match(/token=([a-zA-Z0-9_.-]+)/);
        if (tokenMatch && tokenMatch[1]) {
          navigateTo(`/verify-email?token=${encodeURIComponent(tokenMatch[1])}`);
          return;
        }
      }
      if (notif.actionUrl.startsWith('http')) {
        window.open(notif.actionUrl, '_blank', 'noopener,noreferrer');
      } else {
        navigateTo(notif.actionUrl);
      }
      return;
    }

    if (isVerification) {
      navigateTo('/verify-email');
      return;
    }

    if (notif.title?.toLowerCase().includes('booking') || notif.title?.toLowerCase().includes('pnr')) {
      navigateTo('MY_TRIPS');
    }
  };

  const handleDeleteClick = (e, notifId) => {
    e.stopPropagation();
    deleteNotification(notifId);
  };

  const readCount = notifications.filter((n) => n.read).length;

  return (
    <Drawer
      isOpen={isNotificationDrawerOpen}
      onClose={() => setIsNotificationDrawerOpen(false)}
      title="Travel Alerts & Updates"
      subtitle="Real-time Indian Railways PRS updates, refunds & platform alerts"
    >
      <div className="space-y-4">
        {/* Actions & Status Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-border text-xs gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="h-8 text-primary hover:bg-primary/10"
              >
                <CheckCheck className="w-3.5 h-3.5 mr-1" />
                <span>Mark all read</span>
              </Button>
            )}
            {readCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearReadNotifications}
                className="h-8 text-muted-foreground hover:bg-muted"
              >
                <span>Clear read</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            {/* Live Feed Status Dot */}
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                isRealtimeConnected
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
              }`}
              title={isRealtimeConnected ? 'Real-time WebSocket connection active' : 'Connecting real-time feed...'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isRealtimeConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span>{isRealtimeConnected ? 'Live' : 'Connecting'}</span>
            </span>

            {/* Manual Sync Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refresh()}
              disabled={isLoading}
              className="h-8 px-2 text-muted-foreground hover:text-foreground cursor-pointer"
              title="Sync notifications with server"
              aria-label="Sync notifications with server"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-primary' : ''}`} />
            </Button>

            {notifications.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                className="h-8 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                title="Clear all notifications"
                aria-label="Clear all notifications"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                <span>Clear all</span>
              </Button>
            )}
          </div>
        </div>

        {/* Notifications List or Modern Empty State */}
        {notifications.length === 0 ? (
          <div className="text-center py-16 px-4 space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-primary mx-auto flex items-center justify-center shadow-md shadow-primary/10">
              <Inbox className="w-8 h-8" />
            </div>

            <div className="space-y-1.5 max-w-xs mx-auto">
              <h4 className="text-base font-bold text-foreground">
                No Notifications Yet
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                You're all caught up! Live train status, PNR changes, platform updates, and refund notifications will appear here in real time.
              </p>
            </div>

            <div className="pt-3 flex flex-col items-center justify-center gap-2">
              <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground font-mono">
                <span className={`w-1.5 h-1.5 rounded-full ${isRealtimeConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                <span>{isRealtimeConnected ? 'Live Railway Feed Active' : 'Connecting to live updates...'}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refresh()}
                disabled={isLoading}
                className="h-7 text-xs font-medium text-muted-foreground mt-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Check for updates</span>
              </Button>
            </div>
          </div>
        ) : (
          <div ref={scrollContainerRef} className="space-y-2.5">
            {notifications.map((notif) => {
              const categoryLabel = getCategoryLabel(notif.category, notif.title);
              const badgeVariant = getCategoryBadgeVariant(notif.category, notif.title);
              const hasAction = Boolean(notif.actionLabel || notif.actionUrl || notif.token || notif.title?.toLowerCase().includes('verify'));

              return (
                <div
                  key={notif.id}
                  onClick={() => handleCardClick(notif)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer text-left relative group animate-in fade-in-50 slide-in-from-top-1 duration-200 ${
                    notif.read
                      ? 'bg-slate-100/90 dark:bg-slate-800/80 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 opacity-85 hover:opacity-100'
                      : 'bg-white dark:bg-slate-800 border-teal-500/40 dark:border-teal-700/60 shadow-xs hover:border-teal-500'
                  }`}
                >
                  {/* Delete button on hover */}
                  <button
                    type="button"
                    onClick={(e) => handleDeleteClick(e, notif.id)}
                    className="absolute top-3 right-3 p-1 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    title="Delete notification"
                    aria-label="Delete notification"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-muted shrink-0 mt-0.5 border border-border">
                      {getNotificationIcon(notif.priority, notif.category, notif.title)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5 pr-4">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-foreground leading-snug break-words">
                          {notif.title}
                        </h4>
                        <span className="text-[10px] text-muted-foreground shrink-0 font-mono pt-0.5">
                          {formatRelativeTime(notif.createdAt, notif.timestamp)}
                        </span>
                      </div>

                      <p className="text-xs text-muted-foreground leading-relaxed break-words">
                        {notif.message}
                      </p>

                      {hasAction && (
                        <div className="pt-1">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={(e) => handleActionClick(e, notif)}
                            className="h-7 text-xs font-semibold px-3"
                          >
                            <span>{notif.actionLabel || (notif.title?.toLowerCase().includes('verify') ? 'Verify Email' : 'View Details')}</span>
                            <ArrowRight className="w-3 h-3 ml-1" />
                          </Button>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <Badge variant={badgeVariant} size="sm">
                          {categoryLabel}
                        </Badge>

                        {!notif.read && (
                          <span className="flex items-center gap-1 text-[10px] text-primary font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            <span>Unread</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Drawer>
  );
};

export default NotificationDrawer;
