/**
 * Authentication Validation Utilities
 * Aligned with backend `PasswordPolicyValidator.java` and request DTOs
 */

export const validateEmail = (email) => {
  if (!email || !email.trim()) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Please enter a valid email address';
  }
  return null;
};

export const validatePhone = (phone) => {
  if (!phone || !phone.trim()) return null; // Optional in some contexts
  // E.164 standard regex matching backend
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  if (!phoneRegex.test(phone.trim())) {
    return 'Phone number must be a valid format (e.g. +919876543210)';
  }
  return null;
};

export const validateFullName = (name) => {
  if (!name || !name.trim()) return 'Full name is required';
  if (name.trim().length < 2) return 'Full name must be at least 2 characters';
  if (name.trim().length > 100) return 'Full name must not exceed 100 characters';
  return null;
};

export const evaluatePasswordRequirements = (password = '') => {
  return [
    {
      id: 'length',
      label: 'At least 12 characters',
      satisfied: password.length >= 12
    },
    {
      id: 'uppercase',
      label: 'One uppercase letter (A-Z)',
      satisfied: /[A-Z]/.test(password)
    },
    {
      id: 'lowercase',
      label: 'One lowercase letter (a-z)',
      satisfied: /[a-z]/.test(password)
    },
    {
      id: 'number',
      label: 'One number (0-9)',
      satisfied: /\d/.test(password)
    },
    {
      id: 'special',
      label: 'One special character (!@#$%^&*...)',
      satisfied: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)
    }
  ];
};

export const calculatePasswordStrength = (password = '') => {
  if (!password) return { score: 0, label: 'Empty', color: 'slate' };
  
  const requirements = evaluatePasswordRequirements(password);
  const satisfiedCount = requirements.filter((r) => r.satisfied).length;

  if (password.length < 8) {
    return { score: 1, label: 'Too Weak', color: 'rose' };
  }
  if (satisfiedCount <= 2) {
    return { score: 2, label: 'Weak', color: 'amber' };
  }
  if (satisfiedCount <= 4) {
    return { score: 3, label: 'Good', color: 'blue' };
  }
  return { score: 4, label: 'Strong & Secure', color: 'emerald' };
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  const reqs = evaluatePasswordRequirements(password);
  const failed = reqs.filter((r) => !r.satisfied);
  if (failed.length > 0) {
    return failed[0].label;
  }
  return null;
};

export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) return 'Please confirm your password';
  if (password !== confirmPassword) return 'Passwords do not match';
  return null;
};

export const validateOtp = (otp) => {
  if (!otp || !otp.trim()) return 'OTP code is required';
  if (!/^\d{6}$/.test(otp.trim())) return 'OTP must be exactly 6 digits';
  return null;
};

export default {
  validateEmail,
  validatePhone,
  validateFullName,
  evaluatePasswordRequirements,
  calculatePasswordStrength,
  validatePassword,
  validateConfirmPassword,
  validateOtp
};
