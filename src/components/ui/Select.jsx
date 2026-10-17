import * as React from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function Select({
  label,
  options = [],
  value,
  onChange,
  error,
  helperText,
  leftIcon,
  placeholder = 'Select an option',
  className = '',
  size = 'md',
  searchable = false,
  searchPlaceholder = 'Filter options…',
  disabled = false,
  id,
  name,
  ...props
}) {
  const generatedId = React.useId();
  const selectId = id || generatedId;
  const [query, setQuery] = React.useState('');

  const normalized = React.useMemo(
    () =>
      options.map((option) =>
        typeof option === 'object' && option !== null
          ? {
              value: option.value ?? option.code ?? option.id ?? '',
              label: option.label ?? option.name ?? option.title ?? String(option.value ?? ''),
              disabled: Boolean(option.disabled)
            }
          : { value: String(option), label: String(option), disabled: false }
      ),
    [options]
  );

  const visible = normalized.filter(
    (option) =>
      String(option.value) === String(value) ||
      option.label.toLowerCase().includes(query.toLowerCase())
  );

  const sizeClasses = {
    sm: 'min-h-9 h-9 text-xs py-1.5',
    md: 'min-h-11 h-11 text-sm py-2',
    lg: 'min-h-12 h-12 text-base py-2.5'
  };

  return (
    <div className={cn('w-full space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-foreground tracking-tight"
        >
          {label}
        </label>
      )}

      {searchable && (
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="search"
            aria-label={`Filter ${label || 'options'}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            disabled={disabled}
            className="w-full rounded-xl border border-input bg-background pl-9 pr-3 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none flex items-center z-10"
          >
            {leftIcon}
          </span>
        )}

        <select
          id={selectId}
          name={name}
          value={value ?? ''}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? `${selectId}-desc` : undefined}
          className={cn(
            'w-full appearance-none rounded-xl border border-input bg-background text-foreground ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
            sizeClasses[size] || sizeClasses.md,
            leftIcon ? 'pl-9' : 'pl-3.5',
            'pr-10',
            error && 'border-rose-500 focus-visible:ring-rose-500'
          )}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {visible.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="bg-card text-card-foreground py-1"
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          aria-hidden="true"
          className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
        />
      </div>

      {error && (
        <p id={`${selectId}-desc`} role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${selectId}-desc`} className="text-xs text-muted-foreground">
          {helperText}
        </p>
      )}
    </div>
  );
}

export default Select;
