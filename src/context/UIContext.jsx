import { VIEW_TO_PATH, getViewFromPath } from './navigation.js';
import { UIContext } from './useUI.js';
import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from 'react-router-dom';


// Canonical bidirectional mapping between Views and URL Paths


/**
 * Resolves current view name from a pathname.
 */


export const UIProvider = ({ children }) => {
  const location = useLocation();
  const routerNavigate = useNavigate();

  // Derive currentView automatically from URL pathname
  const currentView = getViewFromPath(location.pathname);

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
    } catch {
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
    } catch {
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
