import React, { createContext, useContext, useState, useEffect } from 'react';

const UIContext = createContext(null);

export const UIProvider = ({ children }) => {
  const [currentView, setCurrentView] = useState('HOME');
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

  const navigateTo = (view) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
