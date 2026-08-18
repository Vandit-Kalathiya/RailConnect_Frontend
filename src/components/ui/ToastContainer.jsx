import React from 'react';
import { useNotification } from '../../context/NotificationContext.jsx';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useNotification();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let borderClass = 'border-[#21466F]';
        let bgIcon = <Info className="w-5 h-5 text-[#5BA7FF] shrink-0" />;

        if (toast.type === 'success') {
          borderClass = 'border-[#39D596]/40 rc-glow-success';
          bgIcon = <CheckCircle2 className="w-5 h-5 text-[#39D596] shrink-0" />;
        } else if (toast.type === 'warning') {
          borderClass = 'border-[#F4BB42]/40 rc-glow-warning';
          bgIcon = <AlertTriangle className="w-5 h-5 text-[#F4BB42] shrink-0" />;
        } else if (toast.type === 'error') {
          borderClass = 'border-[#F05B68]/40 rc-glow-error';
          bgIcon = <XCircle className="w-5 h-5 text-[#F05B68] shrink-0" />;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-[#0D2345] border ${borderClass} rounded-xl p-4 shadow-xl flex items-start gap-3 animate-slide-right`}
          >
            {bgIcon}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-[#F4F8FF]">{toast.title}</h4>
              {toast.description && (
                <p className="text-xs text-[#91A6C3] mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#607895] hover:text-[#F4F8FF] p-1 rounded-md transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
