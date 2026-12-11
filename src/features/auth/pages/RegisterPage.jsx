import { useEffect, useState } from "react";
import { useAuth } from "../../../context/useAuth.js";
import { useUI } from "../../../context/useUI.js";
import { authApi } from "../api/authApi.js";
import { AuthLayout } from '../components/AuthLayout.jsx';
import { FormField } from '../components/FormField.jsx';
import { PasswordField } from '../components/PasswordField.jsx';
import { AuthAlert } from '../components/AuthAlert.jsx';
import {
  User,
  Mail,
  Phone,
  UserPlus,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Send
} from 'lucide-react';
import {
  validateFullName,
  validateEmail,
  validatePhone,
  validatePassword,
  validateConfirmPassword
} from '../utils/validation.js';

export const RegisterPage = () => {
  const { register } = useAuth();
  const { navigateTo } = useUI();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Email verification code state
  const [emailCode, setEmailCode] = useState('');
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [emailVerifying, setEmailVerifying] = useState(false);
  const [emailCooldown, setEmailCooldown] = useState(0);

  // Mobile verification code state
  const [phoneCode, setPhoneCode] = useState('');
  const [phoneCodeSent, setPhoneCodeSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [phoneSending, setPhoneSending] = useState(false);
  const [phoneVerifying, setPhoneVerifying] = useState(false);
  const [phoneCooldown, setPhoneCooldown] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [, setCreatedUser] = useState(null);

  useEffect(() => {
    if (emailCooldown <= 0) return;
    const t = setTimeout(() => setEmailCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [emailCooldown]);

  useEffect(() => {
    if (phoneCooldown <= 0) return;
    const t = setTimeout(() => setPhoneCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phoneCooldown]);

  const handleSendEmailCode = async () => {
    setError(null);
    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldErrors((p) => ({ ...p, email: emailErr }));
      return;
    }

    setEmailSending(true);
    try {
      await authApi.sendRegistrationCode({ email: email.trim() });
      setEmailCodeSent(true);
      setEmailVerified(false);
      setEmailCooldown(30);
      setFieldErrors((p) => ({ ...p, email: null, emailCode: null }));
    } catch (err) {
      setError(err.message || 'Unable to send email verification code.');
    } finally {
      setEmailSending(false);
    }
  };

  const handleVerifyEmailCode = async () => {
    setError(null);
    if (!emailCode.trim()) {
      setFieldErrors((p) => ({ ...p, emailCode: 'Enter the 6-digit code sent to your email' }));
      return;
    }

    setEmailVerifying(true);
    try {
      await authApi.verifyRegistrationCode({ email: email.trim(), otp: emailCode.trim() });
      setEmailVerified(true);
      setFieldErrors((p) => ({ ...p, email: null, emailCode: null }));
    } catch (err) {
      setFieldErrors((p) => ({ ...p, emailCode: err.message || 'Invalid verification code' }));
    } finally {
      setEmailVerifying(false);
    }
  };

  const handleSendPhoneCode = async () => {
    setError(null);
    if (!phoneNumber.trim()) {
      setFieldErrors((p) => ({ ...p, phoneNumber: 'Enter your mobile number first' }));
      return;
    }
    const phoneErr = validatePhone(phoneNumber);
    if (phoneErr) {
      setFieldErrors((p) => ({ ...p, phoneNumber: phoneErr }));
      return;
    }

    setPhoneSending(true);
    try {
      await authApi.sendRegistrationCode({ phoneNumber: phoneNumber.trim() });
      setPhoneCodeSent(true);
      setPhoneVerified(false);
      setPhoneCooldown(30);
      setFieldErrors((p) => ({ ...p, phoneNumber: null, phoneCode: null }));
    } catch (err) {
      setError(err.message || 'Unable to send mobile verification code.');
    } finally {
      setPhoneSending(false);
    }
  };

  const handleVerifyPhoneCode = async () => {
    setError(null);
    if (!phoneCode.trim()) {
      setFieldErrors((p) => ({ ...p, phoneCode: 'Enter the 6-digit code sent to your mobile' }));
      return;
    }

    setPhoneVerifying(true);
    try {
      await authApi.verifyRegistrationCode({ phoneNumber: phoneNumber.trim(), otp: phoneCode.trim() });
      setPhoneVerified(true);
      setFieldErrors((p) => ({ ...p, phoneNumber: null, phoneCode: null }));
    } catch (err) {
      setFieldErrors((p) => ({ ...p, phoneCode: err.message || 'Invalid verification code' }));
    } finally {
      setPhoneVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const errors = {};
    const nameErr = validateFullName(fullName);
    if (nameErr) errors.fullName = nameErr;

    const emailErr = validateEmail(email);
    if (emailErr) {
      errors.email = emailErr;
    } else if (!emailVerified) {
      errors.email = 'Please verify your email with the verification code first';
    }

    const trimmedPhone = phoneNumber.trim();
    const phoneErr = validatePhone(trimmedPhone);
    if (phoneErr) {
      errors.phoneNumber = phoneErr;
    } else if (trimmedPhone && !phoneVerified) {
      errors.phoneNumber = 'Please verify your mobile number with the verification code first';
    }

    const pwdErr = validatePassword(password);
    if (pwdErr) errors.password = pwdErr;

    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) errors.confirmPassword = confirmErr;

    if (!termsAccepted) {
      errors.terms = 'Please accept the Terms to proceed';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const res = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: trimmedPhone || undefined,
        password
      });
      setCreatedUser(res || { email, fullName });
      setIsSuccess(true);
    } catch (err) {
      setError(err.message || 'Registration failed. Please verify your details and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthLayout
        title="Account Created & Verified"
        subtitle="Your account is active and ready to use"
        badgeText="Verified Account"
      >
        <div className="space-y-4 text-center animate-fade-in py-2">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-extrabold text-white">Welcome, {fullName}!</h3>
            <p className="text-xs text-slate-300">
              Your email{phoneNumber.trim() ? ' and mobile number have' : ' has'} been verified and your account is now active:
            </p>
            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 font-mono text-xs font-bold text-emerald-400">
              {email}
            </div>
            <p className="text-[10px] text-slate-400">
              You can now sign in and start booking train tickets seamlessly.
            </p>
          </div>

          <button
            onClick={() => navigateTo('LOGIN')}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Continue to Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your RailConnect account"
      subtitle="Verify your email & mobile number to register securely"
      badgeText="Passenger Registration"
      cardMaxWidth="max-w-xl"
    >
      {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="space-y-3 text-left">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          {/* Full Name */}
          <FormField
            id="reg-name"
            label="Full Legal Name"
            value={fullName}
            onChange={(e) => { setFullName(e.target.value); setFieldErrors((p) => ({ ...p, fullName: null })); }}
            placeholder="e.g. Vandit Kalathiya"
            icon={User}
            error={fieldErrors.fullName}
            autoComplete="name"
            required
            autoFocus
          />

          {/* Master Password */}
          <PasswordField
            id="reg-password"
            label="Master Password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: null })); }}
            placeholder="12+ chars password"
            error={fieldErrors.password}
            autoComplete="new-password"
            required
            showStrengthMeter={true}
          />
        </div>

        {/* Email Address + Verification Code */}
        <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-end gap-2">
            <div className="flex-1">
              <FormField
                id="reg-email"
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailVerified(false);
                  setEmailCodeSent(false);
                  setEmailCode('');
                  setFieldErrors((p) => ({ ...p, email: null, emailCode: null }));
                }}
                placeholder="user@railconnect.io"
                icon={Mail}
                error={fieldErrors.email}
                autoComplete="email"
                required
              />
            </div>

            {emailVerified ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold shrink-0">
                <ShieldCheck className="w-4 h-4" />
                Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSendEmailCode}
                disabled={emailSending || emailCooldown > 0}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {emailSending
                    ? 'Sending...'
                    : emailCooldown > 0
                      ? `Resend (${emailCooldown}s)`
                      : emailCodeSent
                        ? 'Resend Code'
                        : 'Send Code'}
                </span>
              </button>
            )}
          </div>

          {emailCodeSent && !emailVerified && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={emailCode}
                onChange={(e) => {
                  setEmailCode(e.target.value.replace(/\D/g, ''));
                  setFieldErrors((p) => ({ ...p, emailCode: null }));
                }}
                placeholder="Enter 6-digit email code"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono tracking-widest text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleVerifyEmailCode}
                disabled={emailVerifying || emailCode.length < 6}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                {emailVerifying ? 'Verifying...' : 'Verify Email'}
              </button>
            </div>
          )}
          {fieldErrors.emailCode && (
            <p className="text-[10px] text-rose-400 font-medium">{fieldErrors.emailCode}</p>
          )}
        </div>

        {/* Mobile Number + Verification Code */}
        <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-end gap-2">
            <div className="flex-1">
              <FormField
                id="reg-phone"
                label="Mobile Number (Optional — verified if provided)"
                type="tel"
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                  setPhoneVerified(false);
                  setPhoneCodeSent(false);
                  setPhoneCode('');
                  setFieldErrors((p) => ({ ...p, phoneNumber: null, phoneCode: null }));
                }}
                placeholder="+919876543210"
                icon={Phone}
                error={fieldErrors.phoneNumber}
                autoComplete="tel"
              />
            </div>

            {phoneVerified ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold shrink-0">
                <ShieldCheck className="w-4 h-4" />
                Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSendPhoneCode}
                disabled={phoneSending || phoneCooldown > 0 || !phoneNumber.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {phoneSending
                    ? 'Sending...'
                    : phoneCooldown > 0
                      ? `Resend (${phoneCooldown}s)`
                      : phoneCodeSent
                        ? 'Resend Code'
                        : 'Send Code'}
                </span>
              </button>
            )}
          </div>

          {phoneCodeSent && !phoneVerified && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={phoneCode}
                onChange={(e) => {
                  setPhoneCode(e.target.value.replace(/\D/g, ''));
                  setFieldErrors((p) => ({ ...p, phoneCode: null }));
                }}
                placeholder="Enter 6-digit mobile code"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono tracking-widest text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleVerifyPhoneCode}
                disabled={phoneVerifying || phoneCode.length < 6}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                {phoneVerifying ? 'Verifying...' : 'Verify Mobile'}
              </button>
            </div>
          )}
          {fieldErrors.phoneCode && (
            <p className="text-[10px] text-rose-400 font-medium">{fieldErrors.phoneCode}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 items-center">
          {/* Confirm Master Password */}
          <PasswordField
            id="reg-confirm-password"
            label="Confirm Password"
            value={confirmPassword}
            onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors((p) => ({ ...p, confirmPassword: null })); }}
            placeholder="Re-enter password"
            error={fieldErrors.confirmPassword}
            autoComplete="new-password"
            required
          />

          {/* Terms Acceptance */}
          <div className="space-y-0.5 pt-4 sm:pt-3">
            <label className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => { setTermsAccepted(e.target.checked); setFieldErrors((p) => ({ ...p, terms: null })); }}
                className="w-3.5 h-3.5 mt-0.5 rounded border-slate-700 bg-slate-900 text-teal-600 focus:ring-teal-500/20 shrink-0"
              />
              <span className="text-[11px] leading-tight text-slate-400 items-center">
                I agree to the <span className="text-teal-400 hover:underline">Terms of Service</span> & <span className="text-teal-400 hover:underline">Privacy Policy</span>.
              </span>
            </label>
            {fieldErrors.terms && (
              <p className="text-[10px] text-rose-400 font-medium">{fieldErrors.terms}</p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !emailVerified || (Boolean(phoneNumber.trim()) && !phoneVerified)}
          className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-600 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-md shadow-teal-900/40 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
        >
          <UserPlus className="w-4 h-4" />
          <span>{isLoading ? 'Creating Account...' : 'Create Account'}</span>
        </button>
      </form>

      {/* Switch to Sign In */}
      <div className="pt-2.5 border-t border-slate-800 text-center">
        <p className="text-xs text-slate-400">
          Already registered?{' '}
          <button
            type="button"
            onClick={() => navigateTo('LOGIN')}
            className="text-teal-400 hover:text-teal-300 font-bold hover:underline cursor-pointer transition-colors inline-flex items-center gap-1"
          >
            <span>Sign in instead</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </p>
      </div>
    </AuthLayout>
  );
};

export default RegisterPage;
