import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { FormField } from '../components/FormField.jsx';
import { PasswordField } from '../components/PasswordField.jsx';
import { OtpInput } from '../components/OtpInput.jsx';
import { AuthAlert } from '../components/AuthAlert.jsx';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Mail, 
  Phone, 
  LogIn, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  KeyRound,
  CheckCircle2,
  Lock
} from 'lucide-react';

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

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!identifier.trim()) {
      setFieldErrors({ identifier: 'Phone number is required for OTP login' });
      return;
    }

    setIsLoading(true);
    try {
      await requestOtp({ phoneNumber: identifier.trim() });
      setOtpSent(true);
      setCountdown(45);
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please check your phone number and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError(null);

    if (!otpCode || otpCode.length < 6) {
      setError('Please enter the complete 6-digit OTP code');
      return;
    }

    setIsLoading(true);
    try {
      await verifyOtp({ phoneNumber: identifier.trim(), otp: otpCode });
      if (effectiveReturnUrl) {
        navigateTo(effectiveReturnUrl);
      } else {
        navigateTo('HOME');
      }
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP code. Please try again.');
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
              ? 'bg-blue-600 text-white shadow-md'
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
              ? 'bg-blue-600 text-white shadow-md'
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
                className="text-[11px] text-blue-400 hover:underline font-medium cursor-pointer"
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
                className="w-4 h-4 rounded-md border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/20"
              />
              <span>Remember this device</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{isLoading ? 'Signing In Securely...' : 'Sign In to RailConnect'}</span>
          </button>
        </form>
      ) : (
        /* Passwordless OTP Login Form */
        <div className="space-y-4">
          {!otpSent ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <FormField
                id="otp-phone"
                label="Registered Mobile Number"
                type="tel"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="+919876543210"
                icon={Phone}
                error={fieldErrors.identifier}
                required
                autoFocus
                helperText="We will send a 6-digit one-time code to your registered mobile"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>{isLoading ? 'Sending One-Time Password...' : 'Send OTP Code'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center space-y-1">
                <span className="text-xs text-slate-400">Enter 6-digit code sent to</span>
                <div className="font-mono font-bold text-sm text-white">{identifier}</div>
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
                  Change number
                </button>

                {countdown > 0 ? (
                  <span className="text-slate-500 font-mono">Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    disabled={isLoading}
                    className="text-blue-400 hover:underline font-semibold cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length < 6}
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isLoading ? 'Verifying Code...' : 'Verify OTP & Sign In'}</span>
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
            className="text-blue-400 hover:text-blue-300 font-bold hover:underline cursor-pointer transition-colors inline-flex items-center gap-1"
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
