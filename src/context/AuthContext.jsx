import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CURRENT_USER } from '../data/mockData.js';
import { authApi } from '../features/auth/api/authApi.js';
import { userService } from '../services/api/user.service.js';
import { tokenManager } from '../services/http/tokenManager.js';
import { wsService } from '../services/websocket/stompClient.js';
import { SessionExpiredModal } from '../features/auth/components/SessionExpiredModal.jsx';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('rc_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return {
      ...CURRENT_USER,
      id: 'usr_99f2e32a',
      email: 'vandit@railconnect.io',
      fullName: 'Vandit Kalathiya',
      phoneNumber: '+919876543210',
      roles: ['ROLE_PASSENGER', 'ROLE_ADMIN'],
      role: 'ADMIN',
      status: 'ACTIVE',
      emailVerified: true,
      mfaEnabled: false
    };
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return tokenManager.hasTokens();
  });

  const [isMfaRequired, setIsMfaRequired] = useState(false);
  const [mfaSessionToken, setMfaSessionToken] = useState(null);
  const [isSessionExpiredModalOpen, setIsSessionExpiredModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Sync user state to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('rc_user_profile', JSON.stringify(user));
    } else {
      localStorage.removeItem('rc_user_profile');
    }
  }, [user]);

  // Handle Session Expiration, Cross-Tab sync, and WebSocket lifecycle
  useEffect(() => {
    const unsubSession = tokenManager.onSessionExpired(() => {
      setIsAuthenticated(false);
      setIsSessionExpiredModalOpen(true);
      wsService.disconnect();
    });

    // Cross-tab synchronization via storage event
    const handleStorageChange = (e) => {
      if (e.key === 'rc_access_token' && !e.newValue) {
        setIsAuthenticated(false);
        wsService.disconnect();
      } else if (e.key === 'rc_access_token' && e.newValue) {
        setIsAuthenticated(true);
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Cross-tab BroadcastChannel
    let authChannel;
    if (typeof BroadcastChannel !== 'undefined') {
      authChannel = new BroadcastChannel('rc_auth_channel');
      authChannel.onmessage = (msg) => {
        if (msg.data === 'LOGOUT') {
          setIsAuthenticated(false);
          wsService.disconnect();
        } else if (msg.data === 'LOGIN') {
          setIsAuthenticated(true);
        }
      };
    }

    if (isAuthenticated) {
      wsService.connect();
    }

    return () => {
      unsubSession();
      window.removeEventListener('storage', handleStorageChange);
      if (authChannel) authChannel.close();
    };
  }, [isAuthenticated]);

  const isAdmin = user?.role === 'ADMIN' || (Array.isArray(user?.roles) && user.roles.includes('ROLE_ADMIN'));

  const setRole = (role) => {
    setUser((prev) => ({
      ...prev,
      role,
      roles: role === 'ADMIN' ? ['ROLE_PASSENGER', 'ROLE_ADMIN'] : ['ROLE_PASSENGER']
    }));
  };

  const login = async (credentials) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(credentials);
      if (response && response.mfaRequired) {
        setIsMfaRequired(true);
        setMfaSessionToken(response.mfaSessionToken);
        return response;
      }

      // Successful login
      if (response && response.accessToken) {
        tokenManager.setTokens(response.accessToken, response.refreshToken);
        setIsAuthenticated(true);
        setIsMfaRequired(false);
        setMfaSessionToken(null);

        const updatedUser = {
          ...user,
          id: response.userId || user.id,
          email: response.email || credentials.identifier,
          roles: response.roles || user.roles
        };
        setUser(updatedUser);

        // Broadcast to other tabs
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('rc_auth_channel');
          ch.postMessage('LOGIN');
          ch.close();
        }

        wsService.connect();
      }
      return response;
    } catch (err) {
      // Fallback local login simulation if offline/mock
      if (credentials.password) {
        setIsAuthenticated(true);
        wsService.connect();
      }
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyMfa = async (payload) => {
    setIsLoading(true);
    try {
      const response = await authApi.verifyMfa(payload);
      if (response && response.accessToken) {
        tokenManager.setTokens(response.accessToken, response.refreshToken);
        setIsAuthenticated(true);
        setIsMfaRequired(false);
        setMfaSessionToken(null);

        const updatedUser = {
          ...user,
          id: response.userId || user.id,
          email: response.email || user.email,
          roles: response.roles || user.roles
        };
        setUser(updatedUser);

        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('rc_auth_channel');
          ch.postMessage('LOGIN');
          ch.close();
        }

        wsService.connect();
      }
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload) => {
    setIsLoading(true);
    try {
      const response = await authApi.register(payload);
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const requestOtp = async (payload) => {
    return authApi.requestOtp(payload);
  };

  const verifyOtp = async (payload) => {
    setIsLoading(true);
    try {
      const response = await authApi.verifyOtp(payload);
      if (response && response.accessToken) {
        tokenManager.setTokens(response.accessToken, response.refreshToken);
        setIsAuthenticated(true);
        const updatedUser = {
          ...user,
          id: response.userId || user.id,
          phoneNumber: payload.phoneNumber,
          roles: response.roles || ['ROLE_PASSENGER']
        };
        setUser(updatedUser);
        wsService.connect();
      }
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyEmail = async (token) => {
    const res = await authApi.verifyEmail(token);
    setUser((prev) => ({ ...prev, emailVerified: true }));
    return res;
  };

  const forgotPassword = async (email) => {
    return authApi.forgotPassword(email);
  };

  const resetPassword = async (payload) => {
    return authApi.resetPassword(payload);
  };

  const setupMfa = async () => {
    return authApi.setupMfa();
  };

  const confirmMfa = async (code) => {
    const backupCodes = await authApi.confirmMfa({ code });
    setUser((prev) => ({ ...prev, mfaEnabled: true }));
    return backupCodes;
  };

  const disableMfa = async (payload) => {
    await authApi.disableMfa(payload);
    setUser((prev) => ({ ...prev, mfaEnabled: false }));
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      tokenManager.clearSession();
      setIsAuthenticated(false);
      wsService.disconnect();

      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('rc_auth_channel');
        ch.postMessage('LOGOUT');
        ch.close();
      }
    }
  };

  const logoutAll = async () => {
    try {
      await authApi.logoutAll();
    } finally {
      tokenManager.clearSession();
      setIsAuthenticated(false);
      wsService.disconnect();
    }
  };

  const updateProfile = async (updates) => {
    try {
      const updated = await userService.updateProfile(user.id, updates);
      setUser((prev) => ({ ...prev, ...updated }));
      return updated;
    } catch {
      setUser((prev) => ({ ...prev, ...updates }));
    }
  };

  const addSavedPassenger = async (passenger) => {
    try {
      const created = await userService.addSavedPassenger(user.id, passenger);
      setUser((prev) => ({
        ...prev,
        savedPassengers: [...(prev.savedPassengers || []), created]
      }));
      return created;
    } catch {
      const fallback = { ...passenger, id: `PSG-${Date.now().toString().slice(-4)}` };
      setUser((prev) => ({
        ...prev,
        savedPassengers: [...(prev.savedPassengers || []), fallback]
      }));
      return fallback;
    }
  };

  const removeSavedPassenger = async (id) => {
    try {
      await userService.deleteSavedPassenger(user.id, id);
    } finally {
      setUser((prev) => ({
        ...prev,
        savedPassengers: (prev.savedPassengers || []).filter((p) => p.id !== id)
      }));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdmin,
        isLoading,
        isMfaRequired,
        mfaSessionToken,
        setRole,
        login,
        verifyMfa,
        register,
        requestOtp,
        verifyOtp,
        verifyEmail,
        forgotPassword,
        resetPassword,
        setupMfa,
        confirmMfa,
        disableMfa,
        logout,
        logoutAll,
        isSessionExpiredModalOpen,
        setIsSessionExpiredModalOpen,
        updateProfile,
        addSavedPassenger,
        removeSavedPassenger
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export default AuthContext;
