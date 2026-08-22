import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { FormField } from '../components/FormField.jsx';
import { AuthAlert } from '../components/AuthAlert.jsx';
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, KeyRound } from 'lucide-react';
import { validateEmail } from '../utils/validation.js';

export const ForgotPasswordPage = () => {
  const { forgotPassword } = useAuth();
  const { navigateTo } = useUI();

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [emailError, setEmailError] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setEmailError(null);

    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }

    setIsLoading(true);
    try {
      await forgotPassword(email.trim());
      setIsSubmitted(true);
    } catch (err) {
      // Backend security principle: always show neutral success to prevent account enumeration
      setIsSubmitted(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <AuthLayout
        title="Check Your Email"
        subtitle="Password reset instructions have been dispatched"
        badgeText="Reset Dispatched"
        backView="LOGIN"
      >
        <div className="space-y-6 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 mx-auto flex items-center justify-center">
            <Mail className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white">Reset Link Sent</h3>
            <p className="text-xs text-slate-300">
              If an account is associated with <span className="text-blue-400 font-mono font-bold">{email}</span>, you will receive an email with instructions to securely reset your password.
            </p>
            <p className="text-[11px] text-slate-500">
              Please check your spam or junk folder if you do not see it in a few minutes.
            </p>
          </div>

          <button
            onClick={() => navigateTo('LOGIN')}
            className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Sign In</span>
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot Master Password?"
      subtitle="Enter your account email to receive secure recovery instructions"
      badgeText="Account Recovery"
      backView="LOGIN"
    >
      {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <FormField
          id="forgot-email"
          label="Registered Email Address"
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setEmailError(null); }}
          placeholder="e.g. user@railconnect.io"
          icon={Mail}
          error={emailError}
          autoComplete="email"
          required
          autoFocus
          helperText="We will send a one-time cryptographic reset token to this address"
        />

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <KeyRound className="w-4 h-4" />
          <span>{isLoading ? 'Dispatching Reset Link...' : 'Send Password Reset Link'}</span>
        </button>
      </form>

      <div className="pt-4 border-t border-slate-800 text-center">
        <button
          type="button"
          onClick={() => navigateTo('LOGIN')}
          className="text-xs text-slate-400 hover:text-white font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Remembered your password? Sign in</span>
        </button>
      </div>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
