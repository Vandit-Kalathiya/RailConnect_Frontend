import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { PasswordField } from '../components/PasswordField.jsx';
import { AuthAlert } from '../components/AuthAlert.jsx';
import { KeyRound, ArrowRight, CheckCircle2 } from 'lucide-react';
import { validatePassword, validateConfirmPassword } from '../utils/validation.js';

export const ResetPasswordPage = ({ token = '' }) => {
  const { resetPassword } = useAuth();
  const { navigateTo } = useUI();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const errors = {};
    const pwdErr = validatePassword(newPassword);
    if (pwdErr) errors.newPassword = pwdErr;

    const confirmErr = validateConfirmPassword(newPassword, confirmPassword);
    if (confirmErr) errors.confirmPassword = confirmErr;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword({ token: token || 'test-token', newPassword });
      setIsSuccess(true);
    } catch (err) {
      setError(err.message || 'Password reset failed. The link may have expired or is invalid.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthLayout
        title="Password Reset Successful"
        subtitle="You can now sign in with your new credentials"
        badgeText="Password Updated"
        backView="LOGIN"
      >
        <div className="space-y-6 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white">Your master password has been changed.</h3>
            <p className="text-xs text-slate-400">
              All previous sessions have been invalidated for security. Please sign in with your new password.
            </p>
          </div>

          <button
            onClick={() => navigateTo('LOGIN')}
            className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Proceed to Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create New Master Password"
      subtitle="Set a new strong password for your RailConnect account"
      badgeText="Password Reset"
      backView="LOGIN"
    >
      {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <PasswordField
          id="reset-new-password"
          label="New Master Password"
          value={newPassword}
          onChange={(e) => { setNewPassword(e.target.value); setFieldErrors((p) => ({ ...p, newPassword: null })); }}
          placeholder="Enter new strong password"
          error={fieldErrors.newPassword}
          autoComplete="new-password"
          required
          autoFocus
          showRequirements={true}
          showStrengthMeter={true}
        />

        <PasswordField
          id="reset-confirm-password"
          label="Confirm New Master Password"
          value={confirmPassword}
          onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors((p) => ({ ...p, confirmPassword: null })); }}
          placeholder="Re-enter your new password"
          error={fieldErrors.confirmPassword}
          autoComplete="new-password"
          required
        />

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <KeyRound className="w-4 h-4" />
          <span>{isLoading ? 'Updating Password...' : 'Reset & Save Password'}</span>
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
