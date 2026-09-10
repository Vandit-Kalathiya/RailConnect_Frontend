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
  CheckCircle2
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
        <div className="space-y-4 text-center animate-fade-in py-2">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-extrabold text-white">Welcome, {fullName}!</h3>
            <p className="text-xs text-slate-300">
              We’ve sent a secure activation email to:
            </p>
            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 font-mono text-xs font-bold text-blue-400">
              {email}
            </div>
            <p className="text-[10px] text-slate-400">
              Please click the link in your email to verify your address before signing in.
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
      subtitle="Join India’s premier high-speed railway and modern booking network"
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

          {/* Email Address */}
          <FormField
            id="reg-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: null })); }}
            placeholder="user@railconnect.io"
            icon={Mail}
            error={fieldErrors.email}
            autoComplete="email"
            required
          />

          {/* Mobile Number */}
          <FormField
            id="reg-phone"
            label="Mobile Number"
            type="tel"
            value={phoneNumber}
            onChange={(e) => { setPhoneNumber(e.target.value); setFieldErrors((p) => ({ ...p, phoneNumber: null })); }}
            placeholder="+919876543210"
            icon={Phone}
            error={fieldErrors.phoneNumber}
            autoComplete="tel"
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
                className="w-3.5 h-3.5 mt-0.5 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500/20 shrink-0"
              />
              <span className="text-[11px] leading-tight text-slate-400 items-center">
                I agree to the <span className="text-blue-400 hover:underline">Terms of Service</span> & <span className="text-blue-400 hover:underline">Privacy Policy</span>.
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
          disabled={isLoading}
          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-md shadow-blue-600/25 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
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
