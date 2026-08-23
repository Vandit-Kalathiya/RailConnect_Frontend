import React from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
import { hasRole } from '../../../utils/rbac.js';
import { LoginPage } from '../pages/LoginPage.jsx';

/**
 * ProtectedRoute — guards a route behind authentication + optional RBAC role check.
 * 
 * Usage:
 *   <ProtectedRoute>              — any authenticated user
 *   <ProtectedRoute role="ROLE_ADMIN">  — ROLE_ADMIN only
 */
export const ProtectedRoute = ({ children, role }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { currentView } = useUI();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage returnUrl={currentView} />;
  }

  if (role && !hasRole(user, role)) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center space-y-4 py-24">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-500 flex items-center justify-center mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
        </div>
        <div className="space-y-1">
          <h3 className="font-extrabold text-slate-900 dark:text-white">Insufficient Permissions</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            This section requires <span className="font-mono text-amber-600 dark:text-amber-400">{role}</span>.
          </p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
