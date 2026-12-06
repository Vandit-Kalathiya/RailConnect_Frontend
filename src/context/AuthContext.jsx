import { AuthContext } from './useAuth.js';
import { useState, useEffect, useCallback } from "react";
import { tokenManager } from '../services/http/tokenManager.js';
import { authApi } from '../features/auth/api/authApi.js';
import { userService } from '../services/api/user.service.js';
import { wsService } from '../services/websocket/stompClient.js';
import { toast } from '../utils/toast.js';
import { isAdmin as _isAdmin, isOperator as _isOperator, isDispatcher as _isDispatcher, isStationMaster as _isStationMaster, isSupport as _isSupport, isAnalyst as _isAnalyst, isPassenger as _isPassenger, canAccessOpsRoom, canDispatch as _canDispatch, canControlSimulation as _canControlSimulation, canMutateCatalog as _canMutateCatalog, canSeedCatalog as _canSeedCatalog, canManageRefunds as _canManageRefunds, canModerateFeedback as _canModerateFeedback, canViewOpsAnalytics as _canViewOpsAnalytics, hasRole as _hasRole, hasPermission as _hasPermission, ROLES } from "../utils/rbac.js";


// Formats a clean human-readable name from email or profile data
const formatDisplayName = (fullName, email, fallback = 'Traveler') => {
  if (fullName && typeof fullName === 'string' && fullName.trim() && fullName !== 'Verified User') {
    return fullName.trim();
  }
  if (email && typeof email === 'string' && email.includes('@')) {
    const local = email.split('@')[0];
    return local
      .replace(/[._\-+]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
  }
  return fallback;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return tokenManager.hasTokens();
  });

  const [user, setUser] = useState(() => {
    // Only restore user profile if tokens exist
    if (!tokenManager.hasTokens()) {
      return null;
    }
    const saved = localStorage.getItem('rc_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return null;
  });

  const [isMfaRequired, setIsMfaRequired] = useState(false);
  const [mfaSessionToken, setMfaSessionToken] = useState(null);
  const [isSessionExpiredModalOpen, setIsSessionExpiredModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Sync user state to localStorage
  useEffect(() => {
    if (user && isAuthenticated) {
      localStorage.setItem('rc_user_profile', JSON.stringify(user));
    } else if (!isAuthenticated) {
      localStorage.removeItem('rc_user_profile');
    }
  }, [user, isAuthenticated]);

  // Refresh user profile from backend on app initialization if authenticated
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      userService.getProfile(user.id)
        .then((profile) => {
          if (profile && (profile.fullName || profile.name)) {
            const realName = (profile.fullName || profile.name).trim();
            setUser((prev) => {
              if (!prev) return prev;
              const next = {
                ...prev,
                fullName: realName,
                phoneNumber: profile.phoneNumber || prev.phoneNumber,
                emailVerified: Boolean(profile.emailVerified ?? prev.emailVerified),
                mfaEnabled: Boolean(profile.mfaEnabled ?? prev.mfaEnabled)
              };
              localStorage.setItem('rc_user_profile', JSON.stringify(next));
              return next;
            });
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, user?.id]);

  // Listen for session expiration events from tokenManager
  useEffect(() => {
    const unsubSession = tokenManager.onSessionExpired(() => {
      setUser(null);
      setIsAuthenticated(false);
      setIsSessionExpiredModalOpen(true);
      wsService.disconnect();
    });

    // Cross-tab synchronization via storage event
    const handleStorageChange = (e) => {
      if (e.key === 'rc_access_token' && !e.newValue) {
        setUser(null);
        setIsAuthenticated(false);
        wsService.disconnect();
      } else if (e.key === 'rc_access_token' && e.newValue) {
        setIsAuthenticated(true);
        const saved = localStorage.getItem('rc_user_profile');
        if (saved) {
          try { setUser(JSON.parse(saved)); } catch { setUser(null); }
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Cross-tab BroadcastChannel
    let authChannel;
    if (typeof BroadcastChannel !== 'undefined') {
      authChannel = new BroadcastChannel('rc_auth_channel');
      authChannel.onmessage = (msg) => {
        if (msg.data === 'LOGOUT') {
          setUser(null);
          setIsAuthenticated(false);
          wsService.disconnect();
        } else if (msg.data === 'LOGIN') {
          setIsAuthenticated(true);
          const saved = localStorage.getItem('rc_user_profile');
          if (saved) {
            try { setUser(JSON.parse(saved)); } catch { setUser(null); }
          }
        }
      };
    }

    if (isAuthenticated) {
      // Kick the real-time transport as soon as we know we have credentials. Consumers
      // (NotificationContext, SimulationContext) register their subscriptions independently
      // and the client replays them on connect, so ordering here is not significant.
      wsService.connect();
    }

    return () => {
      unsubSession();
      window.removeEventListener('storage', handleStorageChange);
      if (authChannel) authChannel.close();
    };
  }, [isAuthenticated]);

  // ─── Authoritative RBAC Flags (Strictly false when unauthenticated) ──────────
  const isAdmin              = Boolean(isAuthenticated && user && _isAdmin(user));
  const isOperator           = Boolean(isAuthenticated && user && _isOperator(user));
  const isDispatcher         = Boolean(isAuthenticated && user && _isDispatcher(user));
  const isStationMaster      = Boolean(isAuthenticated && user && _isStationMaster(user));
  const isSupport            = Boolean(isAuthenticated && user && _isSupport(user));
  const isAnalyst            = Boolean(isAuthenticated && user && _isAnalyst(user));
  const isPassenger          = Boolean(isAuthenticated && user && _isPassenger(user));

  // Domain Permissions Matrix
  const canAccessOps         = Boolean(isAuthenticated && user && canAccessOpsRoom(user));
  const canDispatch          = Boolean(isAuthenticated && user && _canDispatch(user));
  const canControlSimulation = Boolean(isAuthenticated && user && _canControlSimulation(user));
  const canMutateCatalog     = Boolean(isAuthenticated && user && _canMutateCatalog(user));
  const canSeedCatalog       = Boolean(isAuthenticated && user && _canSeedCatalog(user));
  const canManageRefunds     = Boolean(isAuthenticated && user && _canManageRefunds(user));
  const canModerateFeedback  = Boolean(isAuthenticated && user && _canModerateFeedback(user));
  const canViewOpsAnalytics  = Boolean(isAuthenticated && user && _canViewOpsAnalytics(user));

  // ─── Authentication Workflows ────────────────────────────────────────────────

  const login = async (credentials) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(credentials);
      if (response && response.mfaRequired) {
        setIsMfaRequired(true);
        setMfaSessionToken(response.mfaSessionToken);
        toast.info('2FA Verification Required', 'Please enter your TOTP authenticator code.');
        return response;
      }

      // Successful login
      if (response && response.accessToken) {
        tokenManager.setTokens(response.accessToken, response.refreshToken);
        setIsAuthenticated(true);
        setIsSessionExpiredModalOpen(false);
        setIsMfaRequired(false);
        setMfaSessionToken(null);

        const roles = Array.isArray(response.roles) && response.roles.length > 0
          ? response.roles.map((r) => (r.startsWith('ROLE_') ? r : `ROLE_${r}`))
          : [ROLES.USER];

        const primaryRole = roles.includes(ROLES.ADMIN)
          ? ROLES.ADMIN
          : roles.includes(ROLES.OPERATOR)
          ? ROLES.OPERATOR
          : roles.includes(ROLES.DISPATCHER)
          ? ROLES.DISPATCHER
          : roles.includes(ROLES.ANALYST)
          ? ROLES.ANALYST
          : roles.includes(ROLES.SUPPORT)
          ? ROLES.SUPPORT
          : ROLES.USER;

        const email = response.email || credentials.identifier;
        const displayName = formatDisplayName(response.fullName, email);

        const updatedUser = {
          id: response.userId || 'usr_' + Date.now().toString(36),
          email,
          fullName: displayName,
          phoneNumber: response.phoneNumber || '',
          roles,
          role: primaryRole,
          status: 'ACTIVE',
          emailVerified: Boolean(response.emailVerified),
          mfaEnabled: Boolean(response.mfaEnabled)
        };
        setUser(updatedUser);
        localStorage.setItem('rc_user_profile', JSON.stringify(updatedUser));

        // Fetch full profile from backend to enrich registered fullName
        if (response.userId) {
          userService.getProfile(response.userId)
            .then((prof) => {
              if (prof && (prof.fullName || prof.name)) {
                setUser((prev) => {
                  const next = { ...prev, fullName: prof.fullName || prof.name };
                  localStorage.setItem('rc_user_profile', JSON.stringify(next));
                  return next;
                });
              }
            })
            .catch(() => {});
        }

        // Broadcast to other tabs
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('rc_auth_channel');
          ch.postMessage('LOGIN');
          ch.close();
        }

        wsService.connect();
        toast.success('Welcome back!', `Signed in as ${displayName}`);
      }
      return response;
    } catch (err) {
      toast.error('Login Failed', err.message || 'Invalid username or password.');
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
        setIsSessionExpiredModalOpen(false);
        setIsMfaRequired(false);
        setMfaSessionToken(null);

        const roles = Array.isArray(response.roles) && response.roles.length > 0
          ? response.roles.map((r) => (r.startsWith('ROLE_') ? r : `ROLE_${r}`))
          : [ROLES.USER];

        const primaryRole = roles.includes(ROLES.ADMIN)
          ? ROLES.ADMIN
          : roles.includes(ROLES.OPERATOR)
          ? ROLES.OPERATOR
          : roles.includes(ROLES.DISPATCHER)
          ? ROLES.DISPATCHER
          : roles.includes(ROLES.ANALYST)
          ? ROLES.ANALYST
          : roles.includes(ROLES.SUPPORT)
          ? ROLES.SUPPORT
          : ROLES.USER;

        const email = response.email || (user ? user.email : '');
        const displayName = formatDisplayName(response.fullName, email);

        const updatedUser = {
          id: response.userId || (user ? user.id : 'usr_mfa'),
          email,
          fullName: displayName,
          phoneNumber: response.phoneNumber || (user ? user.phoneNumber : ''),
          roles,
          role: primaryRole,
          status: 'ACTIVE',
          emailVerified: Boolean(response.emailVerified ?? true),
          mfaEnabled: true
        };
        setUser(updatedUser);
        localStorage.setItem('rc_user_profile', JSON.stringify(updatedUser));

        // Fetch full profile from backend to enrich registered fullName
        if (response.userId) {
          userService.getProfile(response.userId)
            .then((prof) => {
              if (prof && (prof.fullName || prof.name)) {
                setUser((prev) => {
                  const next = { ...prev, fullName: prof.fullName || prof.name };
                  localStorage.setItem('rc_user_profile', JSON.stringify(next));
                  return next;
                });
              }
            })
            .catch(() => {});
        }

        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('rc_auth_channel');
          ch.postMessage('LOGIN');
          ch.close();
        }

        wsService.connect();
        toast.success('Two-Factor Authentication Succeeded', 'Identity verified.');
      }
      return response;
    } catch (err) {
      toast.error('2FA Verification Failed', err.message || 'Invalid or expired code.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload) => {
    setIsLoading(true);
    try {
      const response = await authApi.register(payload);
      toast.success('Registration Successful', 'Account created! You can now log in.');
      return response;
    } catch (err) {
      toast.error('Registration Failed', err.message || 'Unable to complete signup.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const requestOtp = async (payload) => {
    try {
      const res = await authApi.requestOtp(payload);
      const isEmail = Boolean(payload.email || (payload.identifier && payload.identifier.includes('@')));
      toast.info(
        isEmail ? 'Email OTP Sent' : 'SMS OTP Sent',
        isEmail
          ? 'Verification passcode sent to your email inbox.'
          : 'Verification passcode sent via SMS to your mobile phone.'
      );
      return res;
    } catch (err) {
      toast.error('OTP Request Failed', err.message || 'Failed to dispatch OTP.');
      throw err;
    }
  };

  const verifyOtp = async (payload) => {
    setIsLoading(true);
    try {
      const response = await authApi.verifyOtp(payload);
      if (response && response.accessToken) {
        tokenManager.setTokens(response.accessToken, response.refreshToken);
        setIsAuthenticated(true);
        setIsSessionExpiredModalOpen(false);
        const roles = Array.isArray(response.roles) && response.roles.length > 0
          ? response.roles.map((r) => (r.startsWith('ROLE_') ? r : `ROLE_${r}`))
          : [ROLES.USER];

        const isEmail = Boolean(payload.email || (payload.identifier && payload.identifier.includes('@')));
        const targetEmail = response.email || (isEmail ? (payload.email || payload.identifier) : (user?.email || ''));
        const targetPhone = response.phoneNumber || (!isEmail ? (payload.phoneNumber || payload.identifier) : (user?.phoneNumber || ''));
        const displayName = formatDisplayName(response.fullName, targetEmail, 'Passenger');

        const updatedUser = {
          id: response.userId || 'usr_' + Date.now().toString(36),
          phoneNumber: targetPhone,
          fullName: displayName,
          email: targetEmail,
          roles,
          role: roles[0],
          status: 'ACTIVE',
          emailVerified: isEmail ? true : Boolean(response.emailVerified ?? true),
          phoneVerified: !isEmail ? true : Boolean(response.phoneVerified ?? true),
          mfaEnabled: Boolean(response.mfaEnabled)
        };
        setUser(updatedUser);
        localStorage.setItem('rc_user_profile', JSON.stringify(updatedUser));
        wsService.connect();
        toast.success(
          isEmail ? 'Email Verified & Signed In' : 'Mobile Verified & Signed In',
          `Welcome back, ${displayName}`
        );
      }
      return response;
    } catch (err) {
      toast.error('Verification Failed', err.message || 'Invalid or expired OTP code.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyEmail = async (token) => {
    try {
      const res = await authApi.verifyEmail(token);
      setUser((prev) => (prev ? { ...prev, emailVerified: true } : null));
      toast.success('Email Verified', 'Your email address is now verified.');
      return res;
    } catch (err) {
      toast.error('Email Verification Failed', err.message || 'Invalid verification link.');
      throw err;
    }
  };

  const forgotPassword = async (email) => {
    try {
      const res = await authApi.forgotPassword(email);
      toast.info('Reset Instructions Sent', 'Please check your email for password reset instructions.');
      return res;
    } catch (err) {
      toast.error('Password Reset Failed', err.message || 'Could not process password reset.');
      throw err;
    }
  };

  const resetPassword = async (payload) => {
    try {
      const res = await authApi.resetPassword(payload);
      toast.success('Password Reset Successful', 'Your password was updated. Please log in.');
      return res;
    } catch (err) {
      toast.error('Password Reset Failed', err.message || 'Failed to update password.');
      throw err;
    }
  };

  const setupMfa = useCallback(async () => {
    try {
      const res = await authApi.setupMfa();
      toast.info('MFA Secret Generated', 'Scan the QR code with your authenticator app.');
      return res;
    } catch (err) {
      toast.error('MFA Setup Failed', err.message || 'Unable to generate MFA setup keys.');
      throw err;
    }
  }, []);

  const confirmMfa = useCallback(async (code) => {
    try {
      const backupCodes = await authApi.confirmMfa({ code });
      setUser((prev) => (prev ? { ...prev, mfaEnabled: true } : null));
      toast.success('Two-Factor Authentication Active', 'MFA has been enabled on your account.');
      return backupCodes;
    } catch (err) {
      toast.error('MFA Confirmation Failed', err.message || 'Incorrect verification code.');
      throw err;
    }
  }, []);

  const disableMfa = useCallback(async (payload) => {
    try {
      await authApi.disableMfa(payload);
      setUser((prev) => (prev ? { ...prev, mfaEnabled: false } : null));
      toast.warning('2FA Disabled', 'Two-Factor Authentication has been removed.');
    } catch (err) {
      toast.error('Failed to Disable 2FA', err.message || 'Could not disable MFA.');
      throw err;
    }
  }, []);

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      tokenManager.clearSession({ notifyExpired: false });
      setIsSessionExpiredModalOpen(false);
      setUser(null);
      setIsAuthenticated(false);
      wsService.disconnect();

      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('rc_auth_channel');
        ch.postMessage('LOGOUT');
        ch.close();
      }
      toast.info('Session Ended', 'You have been logged out.');
    }
  };

  const logoutAll = async () => {
    try {
      await authApi.logoutAll();
    } finally {
      tokenManager.clearSession({ notifyExpired: false });
      setIsSessionExpiredModalOpen(false);
      setUser(null);
      setIsAuthenticated(false);
      wsService.disconnect();
      toast.info('All Sessions Terminated', 'Signed out from all active devices.');
    }
  };

  const updateUserProfile = (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        isLoading,
        isMfaRequired,
        mfaSessionToken,
        isSessionExpiredModalOpen,
        setIsSessionExpiredModalOpen,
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
        updateUserProfile,
        // RBAC Authorities
        isAdmin,
        isOperator,
        isDispatcher,
        isStationMaster,
        isSupport,
        isAnalyst,
        isPassenger,
        // Domain Clearances
        canAccessOps,
        canDispatch,
        canControlSimulation,
        canMutateCatalog,
        canSeedCatalog,
        canManageRefunds,
        canModerateFeedback,
        canViewOpsAnalytics,
        // Helper checkers
        hasRole: (role) => _hasRole(user, role),
        hasPermission: (perm) => _hasPermission(user, perm)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
