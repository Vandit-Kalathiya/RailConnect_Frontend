import React from 'react';
import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext.jsx';
import { hasRole, getRoleDisplayName } from '../../../utils/rbac.js';
import { ShieldAlert, ArrowLeft, Home, LogIn } from 'lucide-react';

/**
 * ProtectedRoute — guards a route behind authentication + optional RBAC role check.
 * 
 * Usage:
 *   <ProtectedRoute>                     — any authenticated user
 *   <ProtectedRoute role="ROLE_ADMIN">   — strictly ROLE_ADMIN
 *   <ProtectedRoute requiresOpsAccess>   — any operations staff (Admin, Operator, Dispatcher, Analyst)
 */
export const ProtectedRoute = ({ children, role, requiresOpsAccess = false }) => {
  const { user, isAuthenticated, canAccessOps, isLoading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  // If not authenticated, redirect to /login with returnUrl parameter
  if (!isAuthenticated) {
    const returnUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?returnUrl=${returnUrl}`} replace />;
  }

  // If requires Operations staff clearance and user lacks permissions
  if (requiresOpsAccess && !canAccessOps) {
    const handleSwitchToStaff = () => {
      logout();
      navigate('/login?returnUrl=' + encodeURIComponent(location.pathname + location.search));
    };

    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col items-center justify-center p-8 font-sans">
        <div className="max-w-md w-full text-center space-y-5 animate-fade-in">
          <div className="w-20 h-20 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-400 mx-auto flex items-center justify-center shadow-lg shadow-rose-950/30">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-white">Operational Clearance Required</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              The <span className="text-blue-400 font-bold">Operations Control Room</span> is restricted to Railway Operations Staff (Administrators, Operations Controllers, Train Dispatchers, or Data Analysts).
              <br />Your current account does not have operational staff clearance.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/')}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Return Home</span>
            </button>
            <button
              onClick={handleSwitchToStaff}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer shadow-lg shadow-blue-600/30"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In as Staff</span>
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Current Account Role: <span className="text-slate-300 font-medium">{getRoleDisplayName(user?.role)}</span>
          </p>
        </div>
      </div>
    );
  }

  // If requires a specific single role (e.g. ROLE_ADMIN)
  if (role && !hasRole(user, role)) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center space-y-4 py-24">
        <div className="w-16 h-16 rounded-2xl bg-rose-100 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-500 flex items-center justify-center mx-auto shadow-md">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Insufficient Permissions</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            This section requires <span className="font-mono text-amber-600 dark:text-amber-400">{role}</span>.
          </p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go Back</span>
        </button>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
