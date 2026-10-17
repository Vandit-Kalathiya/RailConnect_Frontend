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
  CreditCard
} from 'lucide-react';

export const NotificationDrawer = () => {
  const { isNotificationDrawerOpen, setIsNotificationDrawerOpen, navigateTo } = useUI();
  const {
    notifications,
    unreadCount,
    markAllAsRead,
    clearAll,
    clearReadNotifications,
    deleteNotification,
    markAsRead
  } = useNotification();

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
        {/* Actions Bar — Only visible when notifications exist */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between pb-3 border-b border-border text-xs">
            <div className="flex items-center gap-1.5">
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

            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="h-8 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              <span>Clear all</span>
            </Button>
          </div>
        )}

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
                You're all caught up! Live train status, PNR changes, platform updates, and refund notifications will appear here.
              </p>
            </div>

            <div className="pt-3 flex items-center justify-center gap-2 text-[11px] text-muted-foreground font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Railway Feed Active</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((notif) => {
              const categoryLabel = getCategoryLabel(notif.category, notif.title);
              const badgeVariant = getCategoryBadgeVariant(notif.category, notif.title);
              const hasAction = Boolean(notif.actionLabel || notif.actionUrl || notif.token || notif.title?.toLowerCase().includes('verify'));

              return (
                <div
                  key={notif.id}
                  onClick={() => handleCardClick(notif)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer text-left relative group ${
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
                          {notif.timestamp}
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
