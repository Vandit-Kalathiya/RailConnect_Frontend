import React, { useState, useRef, useEffect } from 'react';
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
  Bot,
  Sun,
  Moon,
  Radio,
  LogIn,
  UserPlus,
  Smartphone,
  Key
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isStaff, toggleRole, logout } = useAuth();
  const { currentView, navigateTo, setIsNotificationDrawerOpen, theme, toggleTheme } = useUI();
  const { unreadCount } = useNotification();
  const { resetBookingFlow } = useBooking();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    if (isProfileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isProfileMenuOpen]);

  const handleNavClick = (view) => {
    resetBookingFlow();
    navigateTo(view);
    setIsProfileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors shrink-0">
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
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white leading-tight">
                  Rail<span className="text-blue-600 dark:text-blue-400">Connect</span>
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden md:block">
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
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold py-2.5'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 py-2'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Trains</span>
              </button>

              <button
                onClick={() => handleNavClick('MY_TRIPS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'MY_TRIPS'
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold py-2.5'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 py-2'
                }`}
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>My Trips</span>
              </button>

              <button
                onClick={() => handleNavClick('PNR_STATUS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'PNR_STATUS'
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold py-2.5'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 py-2'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>PNR Tracker</span>
              </button>

              <button
                onClick={() => handleNavClick('AI_COPILOT')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'AI_COPILOT'
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold py-2.5'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 py-2'
                }`}
              >
                <Bot className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>AI Copilot</span>
              </button>

              <button
                onClick={() => handleNavClick('HELP')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'HELP'
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold py-2.5'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 py-2'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Help & Refunds</span>
              </button>
            </nav>
          </div>

          {/* Right Action Icons & Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Dark / Light Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 animate-fade-in" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600 animate-fade-in" />
              )}
            </button>

            {/* "Ops Control Room" Button */}
            <button
              onClick={() => handleNavClick('OPERATIONS')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-blue-400 dark:text-blue-300 text-[11px] sm:text-xs font-bold border border-slate-700 shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
              title="Open Railway Operations & Simulation Control Room"
            >
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Ops Control Room</span>
            </button>

            {/* "Book Tickets" Button */}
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
              className="relative p-1.5 sm:p-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white dark:border-slate-900">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Profile / Auth Action Buttons */}
            {!isAuthenticated ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleNavClick('LOGIN')}
                  className="flex items-center gap-1 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => handleNavClick('REGISTER')}
                  className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>
            ) : (
              <div className="relative shrink-0" ref={profileMenuRef}>
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className={`flex items-center gap-1 p-1 sm:px-2 sm:py-1 rounded-xl transition-all cursor-pointer border ${
                    isProfileMenuOpen
                      ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-400 dark:border-blue-600 ring-2 ring-blue-500/20'
                      : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center text-xs">
                    {user?.fullName?.charAt(0) || user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="hidden lg:block text-left">
                    <span className="text-xs font-bold text-slate-900 dark:text-white block leading-none">
                      {user?.fullName || user?.name}
                    </span>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">
                      {user?.role}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
                      isProfileMenuOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                    }`}
                  />
                </button>

                {/* Profile Dropdown Menu */}
                {isProfileMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-64 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 shadow-2xl p-2 z-50 animate-fade-in origin-top-right"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl mb-2 border border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{user?.fullName || user?.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                      <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">RailCredits:</span>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">₹{user?.railCredits || 1450}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <button
                        onClick={() => handleNavClick('ACCOUNT')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-left cursor-pointer"
                      >
                        <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Passenger & Profile</span>
                      </button>

                      <button
                        onClick={() => handleNavClick('MY_TRIPS')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-left cursor-pointer"
                      >
                        <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Booking History</span>
                      </button>

                      <button
                        onClick={() => handleNavClick('ACTIVE_SESSIONS')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-left cursor-pointer"
                      >
                        <Smartphone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Active Devices & Sessions</span>
                      </button>

                      <button
                        onClick={() => handleNavClick('AI_COPILOT')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-left cursor-pointer"
                      >
                        <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>AI Copilot History</span>
                      </button>

                      {/* Switch to Admin / Customer Role */}
                      <div className="pt-2 mt-1 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={toggleRole}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors text-left cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            <span>Switch to {isAdmin ? 'Customer View' : 'Admin Operations'}</span>
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/80 text-blue-800 dark:text-blue-200 font-bold uppercase">
                            {isAdmin ? 'ADMIN' : 'USER'}
                          </span>
                        </button>
                      </div>

                      <div className="pt-1 mt-1 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={logout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-medium text-left cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
