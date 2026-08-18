import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { useNotification } from '../../context/NotificationContext.jsx';
import { useBooking } from '../../context/BookingContext.jsx';
import { 
  Train, 
  Search, 
  Ticket, 
  Compass, 
  Bell, 
  Sparkles, 
  Shield, 
  User, 
  HelpCircle, 
  LogOut, 
  ChevronDown,
  History,
  Bot
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAdmin, isStaff, toggleRole, logout } = useAuth();
  const { currentView, navigateTo, setIsNotificationDrawerOpen } = useUI();
  const { unreadCount } = useNotification();
  const { resetBookingFlow } = useBooking();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const handleNavClick = (view) => {
    resetBookingFlow();
    navigateTo(view);
    setIsProfileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-colors shrink-0">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo Brand */}
          <div className="flex items-center gap-3 sm:gap-6">
            <button
              onClick={() => handleNavClick('HOME')}
              className="flex items-center gap-2 group text-left cursor-pointer"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform shrink-0">
                <Train className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 leading-tight">
                  Rail<span className="text-blue-600">Connect</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium -mt-0.5 hidden md:block">
                  Next-Gen Railway Platform
                </span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => handleNavClick('HOME')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'HOME'
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Trains</span>
              </button>

              <button
                onClick={() => handleNavClick('MY_TRIPS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'MY_TRIPS'
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>My Trips</span>
              </button>

              <button
                onClick={() => handleNavClick('PNR_STATUS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'PNR_STATUS'
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>PNR Tracker</span>
              </button>

              {/* Single Dedicated AI Copilot Navigation Link */}
              <button
                onClick={() => handleNavClick('AI_COPILOT')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'AI_COPILOT'
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Bot className="w-3.5 h-3.5 text-blue-600" />
                <span>AI Copilot</span>
              </button>

              <button
                onClick={() => handleNavClick('HELP')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'HELP'
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Help & Refunds</span>
              </button>
            </nav>
          </div>

          {/* Right Action Icons & Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Sleek, Compact "Book Tickets" Button (Visible everywhere) */}
            <button
              onClick={() => handleNavClick('HOME')}
              className="flex items-center gap-1 px-2.5 py-1.5 sm:px-3 sm:py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] sm:text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
            >
              <Search className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Book Tickets</span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setIsNotificationDrawerOpen(true)}
              className="relative p-1.5 sm:p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Profile / Admin Switcher Dropdown */}
            <div className="relative shrink-0">
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-1 p-1 sm:px-2 sm:py-1 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all cursor-pointer"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="hidden lg:block text-left">
                  <span className="text-xs font-bold text-slate-900 block leading-none">
                    {user?.name}
                  </span>
                  <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">
                    {user?.role}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-2xl p-2 z-50 animate-fade-in"
                  onClick={() => setIsProfileMenuOpen(false)}
                >
                  <div className="p-3 bg-slate-50 rounded-xl mb-2 border border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">RailCredits:</span>
                      <span className="font-mono font-bold text-emerald-600">₹{user?.railCredits || 1450}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <button
                      onClick={() => handleNavClick('ACCOUNT')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-100 font-medium text-left cursor-pointer"
                    >
                      <User className="w-4 h-4 text-blue-600" />
                      <span>Passenger & Profile</span>
                    </button>

                    <button
                      onClick={() => handleNavClick('MY_TRIPS')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-100 font-medium text-left cursor-pointer"
                    >
                      <History className="w-4 h-4 text-blue-600" />
                      <span>Booking History</span>
                    </button>

                    <button
                      onClick={() => handleNavClick('AI_COPILOT')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-100 font-medium text-left cursor-pointer"
                    >
                      <Bot className="w-4 h-4 text-blue-600" />
                      <span>AI Copilot History</span>
                    </button>

                    {/* Switch to Admin / Customer Role */}
                    <div className="pt-2 mt-1 border-t border-slate-100">
                      <button
                        onClick={toggleRole}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Shield className="w-4 h-4" />
                          <span>Switch to {isAdmin ? 'Customer View' : 'Admin Operations'}</span>
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold uppercase">
                          {isAdmin ? 'ADMIN' : 'USER'}
                        </span>
                      </button>
                    </div>

                    <div className="pt-1 mt-1 border-t border-slate-100">
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-medium text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
