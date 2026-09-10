import React from 'react';
import { useNotification } from '../../context/NotificationContext.jsx';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useNotification();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-24 right-4 sm:right-6 md:bottom-20 md:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        let borderClass = 'border-border-subtle dark:border-slate-800';
        let bgIcon = <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />;

        if (toast.type === 'success') {
          borderClass = 'border-emerald-500/40 bg-emerald-500/5 dark:bg-emerald-950/40';
          bgIcon = <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />;
        } else if (toast.type === 'warning') {
          borderClass = 'border-amber-500/40 bg-amber-500/5 dark:bg-amber-950/40';
          bgIcon = <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />;
        } else if (toast.type === 'error') {
          borderClass = 'border-rose-500/40 bg-rose-500/5 dark:bg-rose-950/40';
          bgIcon = <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />;
        } else {
          borderClass = 'border-blue-500/30 bg-blue-500/5 dark:bg-blue-950/40';
        }

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto rc-card-elevated ${borderClass} p-4 shadow-xl flex items-start gap-3 animate-slide-right backdrop-blur-md`}
          >
            {bgIcon}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-text-title dark:text-white leading-snug">
                {toast.title}
              </h4>
              {toast.description && (
                <p className="text-xs text-text-body dark:text-slate-300 mt-1 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-text-muted hover:text-text-title dark:hover:text-white p-1 rounded-md transition-colors cursor-pointer"
              title="Dismiss toast"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
