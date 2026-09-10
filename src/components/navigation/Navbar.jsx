import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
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
  ShieldCheck, 
  User, 
  HelpCircle, 
  LogOut, 
  ChevronDown, 
  Bot, 
  Sun, 
  Moon, 
  Radio, 
  LogIn, 
  UserPlus, 
  Smartphone, 
  Wallet, 
  CheckCircle2
} from 'lucide-react';
import { getRoleDisplayName, getRoleShortBadge } from '../../utils/rbac.js';

export const Navbar = () => {
  const { user, isAuthenticated, canAccessOps, logout } = useAuth();
  const { currentView, navigateTo, setIsNotificationDrawerOpen, theme, toggleTheme } = useUI();
  const { unreadCount } = useNotification();
  const { resetBookingFlow } = useBooking();
  const location = useLocation();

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

  const pathname = location.pathname;
  const isSearchActive = currentView === 'HOME' || currentView === 'SEARCH_RESULTS' || pathname === '/' || pathname === '/search';
  const isTripsActive = currentView === 'MY_TRIPS' || pathname === '/trips' || pathname === '/my-trips';
  const isPnrActive = currentView === 'PNR_STATUS' || pathname === '/pnr-status' || pathname === '/pnr';
  const isHelpActive = currentView === 'HELP' || pathname === '/help' || pathname === '/support';

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-xs transition-colors duration-200 shrink-0">
      <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Left Side: Brand Logo */}
          <div className="flex items-center shrink-0">
            <button
              onClick={() => handleNavClick('HOME')}
              className="flex items-center gap-2 group text-left cursor-pointer select-none"
            >
              <div className="w-9 h-9 sm:w-9.5 sm:h-9.5 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-blue-500/25 ring-1 ring-white/20 group-hover:scale-105 group-hover:shadow-blue-500/40 transition-all shrink-0">
                <Train className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-base sm:text-lg tracking-tight text-slate-900 dark:text-white leading-tight">
                    Rail<span className="text-blue-600 dark:text-blue-400">Connect</span>
                  </span>
                  <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60">
                    PROD
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden 2xl:block">
                  Next-Gen Rail Platform
                </span>
              </div>
            </button>
          </div>

          {/* Center: Navigation Menu Capsule (Strictly Single Line) */}
          <div className="hidden lg:flex items-center justify-center flex-1 mx-2">
            <nav className="flex items-center p-1 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 backdrop-blur-md shadow-2xs gap-1 shrink-0">
              <button
                onClick={() => handleNavClick('HOME')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  isSearchActive
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50'
                }`}
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">Search Trains</span>
              </button>

              <button
                onClick={() => handleNavClick('MY_TRIPS')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  isTripsActive
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50'
                }`}
              >
                <Ticket className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">My Trips</span>
              </button>

              <button
                onClick={() => handleNavClick('PNR_STATUS')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  isPnrActive
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50'
                }`}
              >
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">PNR Tracker</span>
              </button>

              <button
                onClick={() => handleNavClick('HELP')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  isHelpActive
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/60'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">Help & Refunds</span>
              </button>
            </nav>
          </div>

          {/* Right Side: Action Controls & User Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Dark / Light Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/90 dark:hover:bg-slate-700/90 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 transition-all cursor-pointer shrink-0"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600 transition-transform duration-300 hover:-rotate-12" />
              )}
            </button>

            {/* "Ops Control Room" Button — Strictly for Staff & Admins */}
            {canAccessOps && (
              <button
                onClick={() => handleNavClick('OPERATIONS')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 dark:from-blue-900/60 dark:to-indigo-900/60 hover:from-blue-900 hover:to-indigo-900 text-blue-300 dark:text-blue-200 text-xs font-bold border border-blue-700/50 dark:border-blue-500/40 shadow-xs shadow-blue-900/20 transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
                title="Open Railway Operations & Simulation Mission Control"
              >
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse shrink-0" />
                <span className="whitespace-nowrap">Ops Control Room</span>
              </button>
            )}

            {/* Notification Bell (when authenticated) */}
            {isAuthenticated && (
              <button
                onClick={() => setIsNotificationDrawerOpen(true)}
                className="relative w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/90 dark:hover:bg-slate-700/90 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 transition-all cursor-pointer shrink-0"
                title="Notifications"
                aria-label="View Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-white dark:ring-slate-900 animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* User Profile Dropdown OR Sign In / Register Buttons */}
            {!isAuthenticated ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleNavClick('LOGIN')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-white hover:bg-slate-100/90 dark:hover:bg-slate-800/90 transition-all cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => handleNavClick('REGISTER')}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-500/35 transition-all cursor-pointer active:scale-95 whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>
            ) : (
              <div className="relative shrink-0" ref={profileMenuRef}>
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  aria-expanded={isProfileMenuOpen}
                  aria-haspopup="true"
                  className={`group flex items-center gap-2 sm:gap-2.5 pl-1.5 pr-3 py-1 rounded-full transition-all duration-200 cursor-pointer border select-none whitespace-nowrap ${
                    isProfileMenuOpen
                      ? 'bg-blue-50/90 dark:bg-blue-950/80 border-blue-400/80 dark:border-blue-600/80 ring-2 ring-blue-500/20 shadow-xs'
                      : 'bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-750/90 border-slate-200/80 dark:border-slate-700/80 shadow-2xs hover:shadow-xs'
                  }`}
                >
                  {/* User Avatar */}
                  <div className="relative shrink-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-500 text-white font-bold flex items-center justify-center text-xs shadow-xs ring-2 ring-white/90 dark:ring-slate-900/90">
                      {user?.fullName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" title="Active & Verified" />
                  </div>

                  {/* Name & Role */}
                  <div className="hidden sm:block text-left min-w-0">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block leading-tight truncate max-w-[100px] lg:max-w-[130px] whitespace-nowrap">
                      {user?.fullName || user?.email?.split('@')[0]}
                    </span>
                    {canAccessOps ? (
                      <span className="inline-flex items-center text-[10px] font-semibold text-purple-600 dark:text-purple-400 leading-none mt-0.5 whitespace-nowrap">
                        {getRoleShortBadge(user?.role)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 leading-none mt-0.5 whitespace-nowrap">
                        <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>

                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-200 shrink-0 ${
                      isProfileMenuOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                    }`}
                  />
                </button>

                {/* Profile Dropdown Menu */}
                {isProfileMenuOpen && (
                  <div
                    className="absolute right-0 mt-2.5 w-80 rounded-2xl bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 shadow-2xl p-2.5 z-50 animate-fade-in origin-top-right space-y-1.5"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    {/* User Card Header */}
                    <div className="p-3.5 bg-gradient-to-br from-slate-50 to-blue-50/40 dark:from-slate-800/80 dark:to-slate-800/40 rounded-xl border border-slate-200/70 dark:border-slate-700/60">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-500 text-white font-bold flex items-center justify-center text-base shadow-md shadow-blue-500/20 ring-1 ring-white/20">
                            {user?.fullName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {user?.fullName || user?.email?.split('@')[0]}
                            </p>
                            {!canAccessOps && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" title="Verified Passenger" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {user?.email}
                          </p>
                        </div>
                      </div>

                      {/* Status Badge & RailConnect Wallet Row */}
                      <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            canAccessOps
                              ? 'bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800'
                              : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3 shrink-0" />
                          <span>{canAccessOps ? getRoleDisplayName(user?.role) : 'Verified Passenger'}</span>
                        </span>

                        <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                          <Wallet className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            ₹{user?.railCredits?.toLocaleString('en-IN') || '1,450'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="space-y-0.5 py-1">
                      <button
                        onClick={() => handleNavClick('ACCOUNT')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-white hover:bg-blue-50/70 dark:hover:bg-slate-800/80 font-medium text-left cursor-pointer transition-colors"
                      >
                        <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Passenger Profile & KYC</span>
                      </button>

                      <button
                        onClick={() => handleNavClick('MY_TRIPS')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-white hover:bg-blue-50/70 dark:hover:bg-slate-800/80 font-medium text-left cursor-pointer transition-colors"
                      >
                        <Ticket className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>My Trips & Tickets</span>
                      </button>

                      <button
                        onClick={() => handleNavClick('ACTIVE_SESSIONS')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-white hover:bg-blue-50/70 dark:hover:bg-slate-800/80 font-medium text-left cursor-pointer transition-colors"
                      >
                        <Smartphone className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                        <span>Security & Active Devices</span>
                      </button>

                      <button
                        onClick={() => handleNavClick('AI_COPILOT')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-white hover:bg-blue-50/70 dark:hover:bg-slate-800/80 font-medium text-left cursor-pointer transition-colors"
                      >
                        <Bot className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                        <span>AI Copilot Assistant</span>
                      </button>

                      {/* Operations Control Room — strictly visible ONLY to authorized staff/admin */}
                      {canAccessOps && (
                        <button
                          onClick={() => handleNavClick('OPERATIONS')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800/40 transition-colors text-left cursor-pointer my-1"
                        >
                          <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
                          <span>Ops Control Room</span>
                          <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                            {getRoleShortBadge(user?.role)}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Sign Out */}
                    <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-medium text-left cursor-pointer transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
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

export default Navbar;
