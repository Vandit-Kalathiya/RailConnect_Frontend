import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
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
  Sparkles,
  ShieldCheck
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

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const errors = {};
    const nameErr = validateFullName(fullName);
    if (nameErr) errors.fullName = nameErr;

    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;

    const phoneErr = validatePhone(phoneNumber);
    if (phoneErr) errors.phoneNumber = phoneErr;

    const pwdErr = validatePassword(password);
    if (pwdErr) errors.password = pwdErr;

    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) errors.confirmPassword = confirmErr;

    if (!termsAccepted) {
      errors.terms = 'You must accept the Terms of Service & Privacy Policy to proceed';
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
        phoneNumber: phoneNumber.trim() || undefined,
        password
      });
      setCreatedUser(res || { email, fullName });
      setIsSuccess(true);
    } catch (err) {
      setError(err.message || 'Registration failed. An account with this email may already exist.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthLayout
        title="Account Created Successfully"
        subtitle="Verification link sent to your email"
        badgeText="Verification Pending"
      >
        <div className="space-y-6 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-extrabold text-white">Welcome, {fullName}!</h3>
            <p className="text-xs text-slate-300">
              We’ve sent a secure activation email to:
            </p>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 font-mono text-xs font-bold text-blue-400">
              {email}
            </div>
            <p className="text-[11px] text-slate-400">
              Please click the link in your email to verify your address before signing in.
            </p>
          </div>

          <button
            onClick={() => navigateTo('LOGIN')}
            className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Continue to Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your RailConnect account"
      subtitle="Join India’s premier high-speed railway and modern booking network"
      badgeText="Passenger & Operator Registration"
    >
      {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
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

        <FormField
          id="reg-email"
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: null })); }}
          placeholder="e.g. user@railconnect.io"
          icon={Mail}
          error={fieldErrors.email}
          autoComplete="email"
          required
        />

        <FormField
          id="reg-phone"
          label="Mobile Number (Optional)"
          type="tel"
          value={phoneNumber}
          onChange={(e) => { setPhoneNumber(e.target.value); setFieldErrors((p) => ({ ...p, phoneNumber: null })); }}
          placeholder="+919876543210"
          icon={Phone}
          error={fieldErrors.phoneNumber}
          autoComplete="tel"
          helperText="Required for SMS ticket delivery and instant OTP login"
        />

        <PasswordField
          id="reg-password"
          label="Create Master Password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: null })); }}
          placeholder="Create a strong password (12+ chars)"
          error={fieldErrors.password}
          autoComplete="new-password"
          required
          showRequirements={true}
          showStrengthMeter={true}
        />

        <PasswordField
          id="reg-confirm-password"
          label="Confirm Master Password"
          value={confirmPassword}
          onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors((p) => ({ ...p, confirmPassword: null })); }}
          placeholder="Re-enter your master password"
          error={fieldErrors.confirmPassword}
          autoComplete="new-password"
          required
        />

        {/* Terms Acceptance */}
        <div className="space-y-1 pt-1">
          <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => { setTermsAccepted(e.target.checked); setFieldErrors((p) => ({ ...p, terms: null })); }}
              className="w-4 h-4 mt-0.5 rounded-md border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/20 shrink-0"
            />
            <span className="text-[11px] leading-relaxed">
              I agree to the <span className="text-blue-400 hover:underline">Terms of Service</span>, <span className="text-blue-400 hover:underline">Privacy Policy</span>, and Indian Railways passenger guidelines.
            </span>
          </label>
          {fieldErrors.terms && (
            <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.terms}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>{isLoading ? 'Creating Account...' : 'Create RailConnect Account'}</span>
        </button>
      </form>

      {/* Switch to Sign In */}
      <div className="pt-4 border-t border-slate-800 text-center">
        <p className="text-xs text-slate-400">
          Already registered on RailConnect?{' '}
          <button
            type="button"
            onClick={() => navigateTo('LOGIN')}
            className="text-blue-400 hover:text-blue-300 font-bold hover:underline cursor-pointer transition-colors inline-flex items-center gap-1"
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
