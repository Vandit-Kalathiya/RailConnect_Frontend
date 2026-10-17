import { useId } from 'react';
import { AlertCircle } from 'lucide-react';

export const FormField = ({
  id: providedId,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  icon: Icon,
  disabled = false,
  required = false,
  autoComplete,
  autoFocus = false,
  maxLength,
  helperText,
  rightElement
}) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const errorId = id ? `${id}-error` : undefined;
  const helperId = id ? `${id}-helper` : undefined;

  return (
    <div className="space-y-1.5 text-left">
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="block text-xs font-semibold text-slate-300">
            {label} {required && <span className="text-rose-400">*</span>}
          </label>
          {rightElement}
        </div>
      )}

      <div className="relative rounded-xl shadow-xs">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Icon className="w-4 h-4" />
          </div>
        )}

        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`w-full bg-slate-900/90 border rounded-xl min-h-11 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none transition-all ${
            Icon ? 'pl-10' : 'pl-3.5'
          } pr-3.5 ${
            error
              ? 'border-rose-500/80 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 text-rose-100'
              : 'border-slate-700/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-[11px] text-rose-400 flex items-center gap-1 mt-1 animate-fade-in font-medium">
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-[10px] text-slate-500 mt-1">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default FormField;
