import React from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Drawer } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Bell, CheckCheck, Trash2, ShieldAlert, Sparkles, Clock, AlertTriangle } from 'lucide-react';

export const NotificationDrawer = () => {
  const { isNotificationDrawerOpen, setIsNotificationDrawerOpen } = useUI();
  const { notifications, markAllAsRead, clearAll, markAsRead } = useNotification();

  const getPriorityIcon = (priority, category) => {
    if (priority === 'HIGH') return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    if (category === 'REFUNDS') return <Sparkles className="w-4 h-4 text-emerald-500" />;
    if (category === 'FRAUD') return <ShieldAlert className="w-4 h-4 text-rose-500" />;
    return <Clock className="w-4 h-4 text-blue-500" />;
  };

  return (
    <Drawer
      isOpen={isNotificationDrawerOpen}
      onClose={() => setIsNotificationDrawerOpen(false)}
      title="Live Travel Alerts & Updates"
      subtitle="Real-time Indian Railways PRS updates, refunds & platform alerts"
    >
      <div className="space-y-4">
        {/* Actions Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllAsRead}
            leftIcon={<CheckCheck className="w-3.5 h-3.5" />}
          >
            Mark all read
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50"
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          >
            Clear all
          </Button>
        </div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-slate-400 dark:text-slate-500">
            <Bell className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">No new notifications</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markAsRead(notif.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  notif.read
                    ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 opacity-75'
                    : 'bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-900/60 shadow-sm shadow-blue-500/5 hover:border-blue-300 dark:hover:border-blue-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 shrink-0 mt-0.5">
                    {getPriorityIcon(notif.priority, notif.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {notif.title}
                      </h4>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0">
                        {notif.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                        {notif.category}
                      </span>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400"></span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
};
