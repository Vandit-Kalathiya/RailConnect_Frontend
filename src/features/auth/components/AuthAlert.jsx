import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export const AuthAlert = ({ type = 'error', message, title, onClose, action }) => {
  if (!message) return null;

  const styles = {
    error: {
      bg: 'bg-rose-950/50 border-rose-800/80 text-rose-200',
      icon: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
    },
    warning: {
      bg: 'bg-amber-950/50 border-amber-800/80 text-amber-200',
      icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
    },
    success: {
      bg: 'bg-emerald-950/50 border-emerald-800/80 text-emerald-200',
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
    },
    info: {
      bg: 'bg-blue-950/50 border-blue-800/80 text-blue-200',
      icon: <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
    }
  };

  const current = styles[type] || styles.error;

  return (
    <div
      role="alert"
      className={`p-3.5 rounded-2xl border ${current.bg} flex items-start justify-between gap-3 text-xs animate-fade-in shadow-md text-left`}
    >
      <div className="flex items-start gap-2.5 flex-1">
        {current.icon}
        <div className="space-y-0.5">
          {title && <h4 className="font-bold text-white">{title}</h4>}
          <p className="leading-snug">{message}</p>
          {action && <div className="pt-1.5">{action}</div>}
        </div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors cursor-pointer p-0.5"
          aria-label="Dismiss alert"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default AuthAlert;
