import React from 'react';
import { useUI } from '../../../context/UIContext.jsx';
import { LogIn, Clock, AlertTriangle } from 'lucide-react';

export const SessionExpiredModal = ({ isOpen, onClose }) => {
  const { navigateTo, currentView } = useUI();

  if (!isOpen) return null;

  const handleSignIn = () => {
    onClose();
    navigateTo('LOGIN');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in font-sans">
      <div className="bg-[#0F172A] border border-amber-500/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-center text-slate-100 animate-scale-up">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center">
          <Clock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-extrabold text-white">Session Expired</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your security session has expired due to inactivity. Please sign in again to continue managing your bookings and operations.
          </p>
        </div>

        <button
          onClick={handleSignIn}
          className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer flex items-center justify-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In to Resume Session</span>
        </button>
      </div>
    </div>
  );
};

export default SessionExpiredModal;
