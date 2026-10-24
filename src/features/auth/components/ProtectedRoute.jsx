import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from "../../../context/useAuth.js";
import { hasRole, getRoleDisplayName } from '../../../utils/rbac.js';
import { ShieldAlert, ArrowLeft, Home, LogIn } from 'lucide-react';

/**
 * ProtectedRoute — guards a route behind authentication + optional RBAC role check.
 *
 * Usage:
 *   <ProtectedRoute>                     — any authenticated user
 *   <ProtectedRoute role="ROLE_ADMIN">   — strictly ROLE_ADMIN
 *   <ProtectedRoute requiresOpsAccess>   — any operations staff (Admin, Operator, Dispatcher, Analyst)
 *
 * All states render through semantic theme tokens so the guard follows light/dark.
 */
export const ProtectedRoute = ({ children, role, requiresOpsAccess = false }) => {
  const { user, isAuthenticated, canAccessOps, isLoading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div
          role="status"
          aria-label="Checking your session"
          className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--border)] border-b-[var(--primary)]"
        />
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
      <div className="min-h-screen bg-[var(--background)] flex flex-col items-center justify-center p-8 font-sans">
        <div className="max-w-md w-full text-center space-y-5 animate-rise">
          <div className="w-20 h-20 rounded-3xl rc-status-danger border mx-auto flex items-center justify-center shadow-[var(--shadow-lg)]">
            <ShieldAlert className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-[var(--foreground)]">Operational Clearance Required</h2>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              The <span className="text-[var(--primary)] font-bold">Operations Control Room</span> is restricted
              to Railway Operations Staff (Administrators, Operations Controllers, Train Dispatchers, or Data Analysts).
              <br />Your current account does not have operational staff clearance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--secondary-foreground)] text-xs font-bold transition-all cursor-pointer border border-[var(--border)]"
            >
              <Home className="w-4 h-4" />
              <span>Return Home</span>
            </button>
            <button
              type="button"
              onClick={handleSwitchToStaff}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-bold text-xs transition-all cursor-pointer shadow-[var(--shadow-brand)]"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In as Staff</span>
            </button>
          </div>

          <p className="text-xs text-[var(--muted-foreground)]">
            Current Account Role:{' '}
            <span className="text-[var(--foreground)] font-medium">{getRoleDisplayName(user?.role)}</span>
          </p>
        </div>
      </div>
    );
  }

  // If requires a specific single role (e.g. ROLE_ADMIN)
  if (role && !hasRole(user, role)) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center space-y-4 py-24">
        <div className="w-16 h-16 rounded-2xl rc-status-danger border flex items-center justify-center mx-auto shadow-[var(--shadow-md)]">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold text-[var(--foreground)]">Insufficient Permissions</h3>
          <p className="text-sm text-[var(--muted-foreground)]">
            This section requires <span className="font-mono text-[var(--wayfinding)]">{role}</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--secondary-foreground)] text-xs font-bold transition-all cursor-pointer border border-[var(--border)]"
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
