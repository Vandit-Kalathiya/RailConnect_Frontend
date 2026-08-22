import React from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';

export const ProtectedRoute = ({ children, requiredRole, fallbackView = 'LOGIN' }) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const { currentView } = useUI();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#060B13] flex items-center justify-center text-slate-100 font-sans">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage returnUrl={currentView} />;
  }

  if (requiredRole) {
    const userRoles = Array.isArray(user?.roles) ? user.roles : [user?.role];
    const hasRole = userRoles.includes(requiredRole) || (requiredRole === 'ROLE_ADMIN' && user?.role === 'ADMIN');
    if (!hasRole) {
      return (
        <div className="min-h-screen bg-[#060B13] flex flex-col items-center justify-center p-4 text-center text-slate-100 font-sans space-y-4">
          <div className="p-4 bg-rose-950/40 border border-rose-800/80 rounded-2xl max-w-md space-y-2">
            <h3 className="text-base font-extrabold text-white">Access Denied</h3>
            <p className="text-xs text-slate-300">
              You do not have the required operational permissions ({requiredRole}) to view this section.
            </p>
          </div>
        </div>
      );
    }
  }

  return children;
};

export default ProtectedRoute;
