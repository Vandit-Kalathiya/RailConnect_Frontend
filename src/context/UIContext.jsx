import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const UIContext = createContext(null);

// Canonical bidirectional mapping between Views and URL Paths
export const VIEW_TO_PATH = {
  HOME: '/',
  SEARCH_RESULTS: '/search',
  BOOKING: '/booking',
  CONFIRMATION: '/confirmation',
  MY_TRIPS: '/trips',
  PNR_STATUS: '/pnr-status',
  AI_COPILOT: '/ai-support',
  ACCOUNT: '/account',
  HELP: '/help',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  MFA_CHALLENGE: '/mfa-challenge',
  ACTIVE_SESSIONS: '/active-sessions',
  OPERATIONS: '/operations',
  ADMIN: '/operations'
};

export const PATH_TO_VIEW = {
  '/': 'HOME',
  '/home': 'HOME',
  '/search': 'SEARCH_RESULTS',
  '/booking': 'BOOKING',
  '/confirmation': 'CONFIRMATION',
  '/trips': 'MY_TRIPS',
  '/my-trips': 'MY_TRIPS',
  '/pnr-status': 'PNR_STATUS',
  '/pnr': 'PNR_STATUS',
  '/ai-support': 'AI_COPILOT',
  '/ai-copilot': 'AI_COPILOT',
  '/account': 'ACCOUNT',
  '/profile': 'ACCOUNT',
  '/help': 'HELP',
  '/support': 'HELP',
  '/refunds': 'HELP',
  '/login': 'LOGIN',
  '/register': 'REGISTER',
  '/forgot-password': 'FORGOT_PASSWORD',
  '/reset-password': 'RESET_PASSWORD',
  '/verify-email': 'VERIFY_EMAIL',
  '/mfa-challenge': 'MFA_CHALLENGE',
  '/active-sessions': 'ACTIVE_SESSIONS',
  '/operations': 'OPERATIONS',
  '/admin': 'OPERATIONS'
};

/**
 * Resolves current view name from a pathname.
 */
export const getViewFromPath = (pathname) => {
  if (!pathname) return 'HOME';
  if (pathname.startsWith('/operations')) return 'OPERATIONS';
  if (PATH_TO_VIEW[pathname]) return PATH_TO_VIEW[pathname];
  // Strip trailing slash
  const normalized = pathname.replace(/\/$/, '');
  return PATH_TO_VIEW[normalized] || 'HOME';
};

export const UIProvider = ({ children }) => {
  const location = useLocation();
  const routerNavigate = useNavigate();

  // Derive currentView automatically from URL pathname
  const [currentView, setCurrentViewInternal] = useState(() => getViewFromPath(location.pathname));

  useEffect(() => {
    const view = getViewFromPath(location.pathname);
    setCurrentViewInternal(view);
  }, [location.pathname]);

  const [isAICopilotOpen, setIsAICopilotOpen] = useState(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedTrainForDetails, setSelectedTrainForDetails] = useState(null);
  const [trainsToCompare, setTrainsToCompare] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState('OVERVIEW');

  // Theme Management with Persistent LocalStorage
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem('railconnect_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
      return 'light';
    } catch (e) {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.style.colorScheme = 'dark';
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = 'light';
      }
      localStorage.setItem('railconnect_theme', theme);
    } catch (e) {
      // Ignore in restricted environments
    }
  }, [theme]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setTheme = (newTheme) => {
    if (newTheme === 'dark' || newTheme === 'light') {
      setThemeState(newTheme);
    }
  };

  /**
   * Unified Navigation function.
   * Accepts either a view constant (e.g. 'SEARCH_RESULTS') or a raw URL path (e.g. '/operations/telemetry').
   */
  const navigateTo = useCallback((target, options = {}) => {
    let destPath = '/';

    if (typeof target === 'string') {
      if (target.startsWith('/')) {
        destPath = target;
      } else if (VIEW_TO_PATH[target]) {
        destPath = VIEW_TO_PATH[target];
      } else {
        destPath = `/${target.toLowerCase()}`;
      }
    }

    routerNavigate(destPath, options);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [routerNavigate]);

  const openTrainDetails = (train) => {
    setSelectedTrainForDetails(train);
  };

  const closeTrainDetails = () => {
    setSelectedTrainForDetails(null);
  };

  const toggleCompareTrain = (train) => {
    setTrainsToCompare((prev) => {
      const exists = prev.some((t) => t.id === train.id);
      if (exists) {
        return prev.filter((t) => t.id !== train.id);
      } else {
        if (prev.length >= 3) return prev;
        return [...prev, train];
      }
    });
  };

  return (
    <UIContext.Provider
      value={{
        currentView,
        setCurrentView: navigateTo,
        navigateTo,
        theme,
        toggleTheme,
        setTheme,
        isDarkMode: theme === 'dark',
        isAICopilotOpen,
        setIsAICopilotOpen,
        isNotificationDrawerOpen,
        setIsNotificationDrawerOpen,
        isNotificationsOpen: isNotificationDrawerOpen,
        setIsNotificationsOpen: setIsNotificationDrawerOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        selectedTrainForDetails,
        openTrainDetails,
        closeTrainDetails,
        trainsToCompare,
        toggleCompareTrain,
        isCompareModalOpen,
        setIsCompareModalOpen,
        activeAdminTab,
        setActiveAdminTab
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) throw new Error('useUI must be used within a UIProvider');
  return context;
};

export default UIContext;
