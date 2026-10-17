import React, { useState } from 'react';
import { useAuth } from "../../../context/useAuth.js";
import { useUI } from "../../../context/useUI.js";
import { AuthLayout } from '../components/AuthLayout.jsx';
import { FormField } from '../components/FormField.jsx';
import { PasswordField } from '../components/PasswordField.jsx';
import { OtpInput } from '../components/OtpInput.jsx';
import { AuthAlert } from '../components/AuthAlert.jsx';
import { useSearchParams } from "react-router-dom";
import { Mail, Phone, LogIn, ArrowRight, KeyRound, CheckCircle2, Lock } from "lucide-react";

export const LoginPage = ({ returnUrl }) => {
  const { login, requestOtp, verifyOtp } = useAuth();
  const { navigateTo } = useUI();
  const [searchParams] = useSearchParams();
  const effectiveReturnUrl = returnUrl || searchParams.get('returnUrl') || searchParams.get('redirect');

  const [authMode, setAuthMode] = useState('PASSWORD'); // 'PASSWORD' | 'OTP'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(0);

  // Loading and Error state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  // Countdown timer for OTP resend
  React.useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const errors = {};
    if (!identifier.trim()) errors.identifier = 'Email or phone number is required';
    if (!password) errors.password = 'Password is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const res = await login({ identifier: identifier.trim(), password, rememberMe });
      if (res && res.mfaRequired) {
        navigateTo('MFA_CHALLENGE');
        return;
      }
      // Successful login -> Redirect
      if (effectiveReturnUrl) {
        navigateTo(effectiveReturnUrl);
      } else {
        navigateTo('HOME');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please check your email/phone and password.');
    } finally {
      setIsLoading(false);
    }
  };

  const isEmailTarget = identifier.includes('@');

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const clean = identifier.trim();
    if (!clean) {
      setFieldErrors({ identifier: 'Email address or mobile phone number is required' });
      return;
    }

    setIsLoading(true);
    try {
      const isEmail = clean.includes('@');
      await requestOtp(isEmail ? { email: clean, identifier: clean } : { phoneNumber: clean, identifier: clean });
      setOtpSent(true);
      setCountdown(45);
    } catch (err) {
      setError(err.message || 'Failed to dispatch verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError(null);

    if (!otpCode || otpCode.length < 6) {
      setError('Please enter the complete 6-digit verification code');
      return;
    }

    setIsLoading(true);
    try {
      const clean = identifier.trim();
      const isEmail = clean.includes('@');
      await verifyOtp(isEmail ? { email: clean, identifier: clean, otp: otpCode } : { phoneNumber: clean, identifier: clean, otp: otpCode });
      if (effectiveReturnUrl) {
        navigateTo(effectiveReturnUrl);
      } else {
        navigateTo('HOME');
      }
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back to RailConnect"
      subtitle="Sign in to manage bookings, track live trains, and access mission operations"
      badgeText="Secure Passenger & Ops Portal"
    >
      {/* Mode Switcher: Password vs Instant Phone OTP */}
      <div className="grid grid-cols-2 p-1 bg-slate-900/90 rounded-2xl border border-slate-800 text-xs font-bold font-mono">
        <button
          type="button"
          onClick={() => { setAuthMode('PASSWORD'); setError(null); }}
          className={`py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            authMode === 'PASSWORD'
              ? 'bg-teal-700 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Password</span>
        </button>

        <button
          type="button"
          onClick={() => { setAuthMode('OTP'); setError(null); }}
          className={`py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            authMode === 'OTP'
              ? 'bg-teal-700 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Instant OTP</span>
        </button>
      </div>

      {/* Global Error Alert */}
      {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

      {/* Password Login Form */}
      {authMode === 'PASSWORD' ? (
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <FormField
            id="login-identifier"
            label="Email or Mobile Number"
            type="text"
            value={identifier}
            onChange={(e) => { setIdentifier(e.target.value); setFieldErrors((p) => ({ ...p, identifier: null })); }}
            placeholder="e.g. user@railconnect.io or +919876543210"
            icon={identifier.includes('@') ? Mail : Phone}
            error={fieldErrors.identifier}
            autoComplete="username"
            required
            autoFocus
          />

          <PasswordField
            id="login-password"
            label="Password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: null })); }}
            placeholder="Enter your account password"
            error={fieldErrors.password}
            autoComplete="current-password"
            required
            rightElement={
              <button
                type="button"
                onClick={() => navigateTo('FORGOT_PASSWORD')}
                className="text-[11px] text-teal-400 hover:underline font-medium cursor-pointer"
              >
                Forgot password?
              </button>
            }
          />

          {/* Remember Me Checkbox */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded-md border-slate-700 bg-slate-900 text-teal-600 focus:ring-teal-500/20"
              />
              <span>Remember this device</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-teal-900/40 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{isLoading ? 'Signing In Securely...' : 'Sign In to RailConnect'}</span>
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => { setAuthMode('OTP'); setError(null); }}
              className="text-xs text-teal-400 hover:underline font-medium cursor-pointer"
            >
              Verify & Sign In via Email OTP / SMS OTP instead →
            </button>
          </div>
        </form>
      ) : (
        /* Unified Email & SMS OTP Login / Verification Form */
        <div className="space-y-4">
          {!otpSent ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <FormField
                id="otp-identifier"
                label="Registered Email or Mobile Number"
                type={isEmailTarget ? "email" : "text"}
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setFieldErrors((p) => ({ ...p, identifier: null }));
                }}
                placeholder="e.g. user@railconnect.io or +919876543210"
                icon={isEmailTarget ? Mail : Phone}
                error={fieldErrors.identifier}
                required
                autoFocus
                helperText={
                  isEmailTarget
                    ? "We will send a 6-digit verification code to your email inbox & notifications."
                    : "We will send a 6-digit verification code via SMS to your mobile phone."
                }
              />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-teal-900/40 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {isLoading
                    ? 'Dispatching Verification Code...'
                    : isEmailTarget
                    ? 'Send Email Verification OTP'
                    : 'Send SMS Verification OTP'}
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center space-y-1">
                <span className="text-xs text-slate-400">
                  {isEmailTarget ? 'Enter 6-digit code sent to your email' : 'Enter 6-digit code sent via SMS to'}
                </span>
                <div className="font-mono font-bold text-sm text-white flex items-center justify-center gap-2">
                  {isEmailTarget ? <Mail className="w-4 h-4 text-teal-400" /> : <Phone className="w-4 h-4 text-teal-400" />}
                  <span>{identifier}</span>
                </div>
              </div>

              <OtpInput
                length={6}
                value={otpCode}
                onChange={setOtpCode}
                disabled={isLoading}
                autoFocus
              />

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Change {isEmailTarget ? 'email' : 'number'}
                </button>

                {countdown > 0 ? (
                  <span className="text-slate-500 font-mono">Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    disabled={isLoading}
                    className="text-teal-400 hover:underline font-semibold cursor-pointer"
                  >
                    Resend Code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length < 6}
                className="w-full py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-teal-900/40 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isLoading ? 'Verifying Credentials...' : 'Verify OTP & Sign In'}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* Switch to Registration */}
      <div className="pt-4 border-t border-slate-800 text-center">
        <p className="text-xs text-slate-400">
          Don’t have a RailConnect account?{' '}
          <button
            type="button"
            onClick={() => navigateTo('REGISTER')}
            className="text-teal-400 hover:text-teal-300 font-bold hover:underline cursor-pointer transition-colors inline-flex items-center gap-1"
          >
            <span>Create an account</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </p>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
