import React from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Drawer } from '../ui/Modal.jsx';
import { 
  Bell, 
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
  ExternalLink,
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

    // Engagement Trigger Categories (Insight Service)
    if (cat === 'DELAY_IMPACT') {
      return <Clock className="w-4 h-4 text-amber-500" />;
    }
    if (cat === 'WAITLIST_PROMOTION') {
      return <Sparkles className="w-4 h-4 text-emerald-500" />;
    }
    if (cat === 'ABANDONED_SEAT_HOLD') {
      return <ShieldAlert className="w-4 h-4 text-blue-500" />;
    }
    if (cat === 'POST_CANCELLATION_REBOOK') {
      return <Train className="w-4 h-4 text-purple-500" />;
    }
    if (cat === 'POST_JOURNEY_REVIEW') {
      return <Sparkles className="w-4 h-4 text-indigo-400" />;
    }
    if (cat === 'INSIGHT_BROADCAST') {
      return <Sparkles className="w-4 h-4 text-amber-400" />;
    }

    if (lowerTitle.includes('login') || lowerTitle.includes('welcome') || cat === 'LOGIN_SUCCEEDED') {
      return <UserCheck className="w-4 h-4 text-emerald-500" />;
    }
    if (lowerTitle.includes('mfa') || lowerTitle.includes('2fa') || cat === 'MFA_ENABLED') {
      return <ShieldCheck className="w-4 h-4 text-indigo-500" />;
    }
    if (lowerTitle.includes('password') || cat === 'PASSWORD_CHANGED') {
      return <KeyRound className="w-4 h-4 text-amber-500" />;
    }
    if (priority === 'HIGH' || cat === 'ALERT') {
      return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    }
    if (cat === 'REFUNDS' || cat === 'PAYMENT' || lowerTitle.includes('refund') || lowerTitle.includes('payment')) {
      return <CreditCard className="w-4 h-4 text-emerald-500" />;
    }
    if (cat === 'FRAUD' || cat === 'SECURITY') {
      return <ShieldAlert className="w-4 h-4 text-rose-500" />;
    }
    if (lowerTitle.includes('verify') || cat === 'EMAIL') {
      return <MailCheck className="w-4 h-4 text-indigo-500" />;
    }
    if (cat === 'BOOKINGS' || cat === 'TICKETS' || lowerTitle.includes('booking') || lowerTitle.includes('pnr')) {
      return <Ticket className="w-4 h-4 text-blue-500" />;
    }
    if (cat === 'JOURNEY' || cat === 'TRAIN' || lowerTitle.includes('platform')) {
      return <Train className="w-4 h-4 text-cyan-500" />;
    }
    return <Clock className="w-4 h-4 text-blue-400" />;
  };

  const getCategoryLabel = (category, title = '') => {
    const cat = (category || '').toUpperCase();
    const lowerTitle = (title || '').toLowerCase();

    // Engagement Trigger Enums
    if (cat === 'DELAY_IMPACT') return 'DELAY ASSIST';
    if (cat === 'WAITLIST_PROMOTION') return 'SEAT CONFIRMED';
    if (cat === 'ABANDONED_SEAT_HOLD') return 'EXPIRING HOLD';
    if (cat === 'POST_CANCELLATION_REBOOK') return 'REBOOK ALTERNATIVE';
    if (cat === 'POST_JOURNEY_REVIEW') return 'TRIP FEEDBACK';
    if (cat === 'INSIGHT_BROADCAST') return 'NETWORK ADVISORY';

    if (lowerTitle.includes('login') || cat === 'LOGIN_SUCCEEDED' || lowerTitle.includes('welcome')) return 'SECURITY';
    if (lowerTitle.includes('mfa') || lowerTitle.includes('password') || cat === 'MFA_ENABLED' || cat === 'PASSWORD_CHANGED') return 'SECURITY';
    if (lowerTitle.includes('verify')) return 'ACCOUNT';
    if (cat === 'EMAIL') return 'ACCOUNT';
    if (cat === 'IN_APP') return 'UPDATE';
    if (cat === 'SMS') return 'SMS ALERT';
    return cat || 'JOURNEY';
  };

  const getCategoryBadgeClass = (category, title = '') => {
    const label = getCategoryLabel(category, title);
    const cat = (category || '').toUpperCase();

    if (cat === 'DELAY_IMPACT' || label === 'ALERT' || label === 'URGENT') {
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    }
    if (cat === 'WAITLIST_PROMOTION' || label === 'REFUNDS' || label === 'PAYMENT' || label === 'SECURITY') {
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    }
    if (cat === 'POST_CANCELLATION_REBOOK') {
      return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
    }
    if (cat === 'ABANDONED_SEAT_HOLD') {
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
    }
    if (cat === 'POST_JOURNEY_REVIEW') {
      return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    }
    if (label === 'FRAUD') {
      return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
    }
    if (label === 'ACCOUNT') {
      return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';
    }
    return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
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

    if (notif.token && notif.title?.toLowerCase().includes('verify')) {
      const searchParams = new URLSearchParams(window.location.search);
      searchParams.set('token', notif.token);
      window.history.pushState({}, '', `?${searchParams.toString()}`);
      navigateTo('VERIFY_EMAIL');
      return;
    }

    if (notif.actionUrl) {
      if (notif.actionUrl.startsWith('http')) {
        window.open(notif.actionUrl, '_blank', 'noopener,noreferrer');
      } else {
        navigateTo(notif.actionUrl);
      }
    } else if (notif.title?.toLowerCase().includes('booking') || notif.title?.toLowerCase().includes('pnr')) {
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
      title={
        <div className="flex items-center gap-2">
          <span>Travel Alerts & Updates</span>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold font-mono">
              {unreadCount} new
            </span>
          )}
        </div>
      }
      subtitle="Real-time Indian Railways PRS updates, refunds & platform alerts"
    >
      <div className="space-y-4">
        {/* Actions Bar — Only visible when notifications exist */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
              {readCount > 0 && (
                <button
                  onClick={clearReadNotifications}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors cursor-pointer"
                >
                  <span>Clear read</span>
                </button>
              )}
            </div>

            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-semibold transition-colors cursor-pointer ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear all</span>
            </button>
          </div>
        )}

        {/* Notifications List or Modern Empty State */}
        {notifications.length === 0 ? (
          <div className="text-center py-16 px-4 space-y-4 animate-fade-in font-sans">
            <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/80 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center shadow-lg shadow-blue-500/10">
              <Inbox className="w-8 h-8" />
            </div>

            <div className="space-y-1.5 max-w-xs mx-auto">
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                No Notifications Yet
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                You're all caught up! Live train status, PNR changes, platform updates, and refund notifications will appear here in real time.
              </p>
            </div>

            <div className="pt-3 flex items-center justify-center gap-2 text-[11px] text-slate-400 dark:text-slate-500 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Railway Feed Active</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 animate-fade-in">
            {notifications.map((notif) => {
              const categoryLabel = getCategoryLabel(notif.category, notif.title);
              const hasAction = Boolean(notif.actionLabel || notif.actionUrl || notif.token || notif.title?.toLowerCase().includes('verify'));

              return (
                <div
                  key={notif.id}
                  onClick={() => handleCardClick(notif)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer text-left relative group ${
                    notif.read
                      ? 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/80 opacity-80 hover:opacity-100'
                      : 'bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-900/70 shadow-sm shadow-blue-500/5 hover:border-blue-400 dark:hover:border-blue-700'
                  }`}
                >
                  {/* Delete button on hover */}
                  <button
                    onClick={(e) => handleDeleteClick(e, notif.id)}
                    className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    title="Delete notification"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5 border border-slate-200/60 dark:border-slate-700/60">
                      {getNotificationIcon(notif.priority, notif.category, notif.title)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5 pr-4">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">
                          {notif.title}
                        </h4>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0 font-mono pt-0.5">
                          {notif.timestamp}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                        {notif.message}
                      </p>

                      {/* Interactive Action CTA Button if available */}
                      {hasAction && (
                        <div className="pt-1">
                          <button
                            onClick={(e) => handleActionClick(e, notif)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold transition-colors shadow-xs cursor-pointer"
                          >
                            <span>{notif.actionLabel || (notif.title?.toLowerCase().includes('verify') ? 'Verify Email' : 'View Details')}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-full border uppercase tracking-wider ${getCategoryBadgeClass(notif.category, notif.title)}`}>
                          {categoryLabel}
                        </span>

                        {!notif.read && (
                          <span className="flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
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
