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

  // ---------------------------------------------------------------------------
  // Theme Management
  //
  // `theme` is the user's *preference* ('light' | 'dark' | 'system').
  // `resolvedTheme` is what is actually painted ('light' | 'dark').
  //
  // The pre-paint bootstrap in index.html has already applied the correct class
  // by the time React mounts, so the initial state here only reads it back —
  // it must never disagree with what is already on screen, or the page would
  // visibly flip on hydration.
  // ---------------------------------------------------------------------------
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem('railconnect_theme');
      if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
      return 'system';
    } catch {
      return 'system';
    }
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState(() => {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch {
      return false;
    }
  });

  const resolvedTheme = theme === 'system'
    ? (systemPrefersDark ? 'dark' : 'light')
    : theme;

  // Follow the OS preference live, so a user on "system" sees the app switch
  // when their OS does its scheduled light/dark change.
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => setSystemPrefersDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Apply the resolved theme to <html>.
  useEffect(() => {
    const root = document.documentElement;
    const isDark = resolvedTheme === 'dark';

    // Suppress transitions for one frame so the whole page doesn't animate its
    // colours simultaneously when the theme flips.
    root.classList.add('theme-transitioning');
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = resolvedTheme;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0B1220' : '#F7F9F8');
    }

    const raf = requestAnimationFrame(() => root.classList.remove('theme-transitioning'));
    return () => cancelAnimationFrame(raf);
  }, [resolvedTheme]);

  // Persist the preference and keep other tabs in step.
  useEffect(() => {
    try {
      localStorage.setItem('railconnect_theme', theme);
    } catch {
      // Ignore in restricted environments
    }
  }, [theme]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== 'railconnect_theme') return;
      const next = event.newValue;
      if (next === 'dark' || next === 'light' || next === 'system') {
        setThemeState(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const current = prev === 'system'
        ? (systemPrefersDark ? 'dark' : 'light')
        : prev;
      return current === 'dark' ? 'light' : 'dark';
    });
  }, [systemPrefersDark]);

  const setTheme = useCallback((newTheme) => {
    if (newTheme === 'dark' || newTheme === 'light' || newTheme === 'system') {
      setThemeState(newTheme);
    }
  }, []);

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
        resolvedTheme,
        toggleTheme,
        setTheme,
        isDarkMode: resolvedTheme === 'dark',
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
