import React from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { useBooking } from '../../context/BookingContext.jsx';
import { Search, Ticket, Sparkles, User, HelpCircle, Bot } from 'lucide-react';

export const MobileNav = () => {
  const { currentView, navigateTo } = useUI();
  const { resetBookingFlow } = useBooking();

  const handleNav = (view) => {
    resetBookingFlow();
    navigateTo(view);
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 shadow-xl px-2 py-1.5 safe-area-pb transition-colors">
      <div className="flex items-center justify-around">
        <button
          onClick={() => handleNav('HOME')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-semibold transition-all ${
            currentView === 'HOME' 
              ? 'text-blue-600 dark:text-blue-400 font-bold' 
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>

        <button
          onClick={() => handleNav('MY_TRIPS')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-semibold transition-all ${
            currentView === 'MY_TRIPS' 
              ? 'text-blue-600 dark:text-blue-400 font-bold' 
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Ticket className="w-5 h-5" />
          <span>Trips</span>
        </button>

        {/* Floating Center Dedicated AI Copilot button */}
        <button
          onClick={() => handleNav('AI_COPILOT')}
          className={`flex flex-col items-center justify-center -mt-5 w-12 h-12 rounded-2xl shadow-lg border-2 border-white dark:border-slate-800 transition-transform ${
            currentView === 'AI_COPILOT'
              ? 'bg-blue-800 text-white scale-110 shadow-blue-600/40 ring-2 ring-blue-400'
              : 'bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 text-white shadow-blue-500/35 hover:scale-105'
          }`}
        >
          <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
        </button>

        <button
          onClick={() => handleNav('ACCOUNT')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-semibold transition-all ${
            currentView === 'ACCOUNT' 
              ? 'text-blue-600 dark:text-blue-400 font-bold' 
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Account</span>
        </button>

        <button
          onClick={() => handleNav('HELP')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-semibold transition-all ${
            currentView === 'HELP' 
              ? 'text-blue-600 dark:text-blue-400 font-bold' 
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-5 h-5" />
          <span>Help</span>
        </button>
      </div>
    </div>
  );
};
