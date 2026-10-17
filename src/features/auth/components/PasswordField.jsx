import { useState } from "react";
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { PasswordRequirements } from './PasswordRequirements.jsx';
import { calculatePasswordStrength } from '../utils/validation.js';

export const PasswordField = ({
  id = 'password',
  label = 'Password',
  value,
  onChange,
  onBlur,
  placeholder = 'Enter your password',
  error,
  disabled = false,
  required = false,
  autoComplete = 'current-password',
  showRequirements = false,
  showStrengthMeter = false,
  rightElement
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const strength = calculatePasswordStrength(value);

  const errorId = `${id}-error`;

  return (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="block text-xs font-semibold text-slate-300">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
        {rightElement}
      </div>

      <div className="relative rounded-xl shadow-xs">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
          <Lock className="w-4 h-4" />
        </div>

        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full bg-slate-900/90 border rounded-xl min-h-11 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none transition-all ${
            error
              ? 'border-rose-500/80 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 text-rose-100'
              : 'border-slate-700/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        />

        {/* Show / Hide Toggle Button */}
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          disabled={disabled}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          title={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {/* Live Strength Meter */}
      {showStrengthMeter && value && (
        <div className="space-y-1 pt-1">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-400">Strength:</span>
            <span className={`font-bold ${
              strength.score === 1 ? 'text-rose-400' :
              strength.score === 2 ? 'text-amber-400' :
              strength.score === 3 ? 'text-blue-400' : 'text-emerald-400'
            }`}>
              {strength.label}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden flex gap-1">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`flex-1 h-full rounded-full transition-all duration-300 ${
                  step <= strength.score
                    ? strength.score === 1
                      ? 'bg-rose-500'
                      : strength.score === 2
                      ? 'bg-amber-500'
                      : strength.score === 3
                      ? 'bg-blue-500'
                      : 'bg-emerald-500'
                    : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Error display */}
      {error && (
        <p id={errorId} role="alert" className="text-[11px] text-rose-400 flex items-center gap-1 mt-1 animate-fade-in font-medium">
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {/* Live Requirements List */}
      {showRequirements && <PasswordRequirements password={value} />}
    </div>
  );
};

export default PasswordField;
