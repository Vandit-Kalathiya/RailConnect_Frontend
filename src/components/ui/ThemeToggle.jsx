import { Monitor, Moon, Sun, Check } from 'lucide-react';
import { useUI } from '../../context/useUI.js';
import { Button } from './Button.jsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from './DropdownMenu.jsx';
import { cn } from '../../utils/cn.js';

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun, hint: 'Always light' },
  { value: 'dark', label: 'Dark', icon: Moon, hint: 'Always dark' },
  { value: 'system', label: 'System', icon: Monitor, hint: 'Match your device' }
];

/**
 * Theme switcher.
 *
 * Offers an explicit three-way choice rather than a binary toggle. A binary
 * toggle silently discards "follow my OS", which is what most users actually
 * want; here it is a first-class option and the default for new visitors.
 *
 * @param {'icon'|'menu'} [variant] - `icon` renders the compact navbar button,
 *   `menu` renders a labelled row for settings surfaces.
 */
export function ThemeToggle({ variant = 'icon', className }) {
  const { theme, resolvedTheme, setTheme } = useUI();

  const ActiveIcon = resolvedTheme === 'dark' ? Moon : Sun;

  if (variant === 'menu') {
    return (
      <div className={cn('space-y-2', className)}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--foreground)]">Appearance</span>
          <span className="text-[11px] text-[var(--muted-foreground)]">
            {theme === 'system' ? `Following device (${resolvedTheme})` : `Always ${theme}`}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme preference">
          {OPTIONS.map(({ value, label, icon: Icon }) => {
            const isSelected = theme === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setTheme(value)}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer',
                  isSelected
                    ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)] ring-1 ring-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn('rounded-xl text-[var(--muted-foreground)] hover:text-[var(--foreground)]', className)}
          aria-label={`Theme: ${theme}. Change appearance`}
        >
          <ActiveIcon className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {OPTIONS.map(({ value, label, icon: Icon, hint }) => (
          <DropdownMenuItem
            key={value}
            onSelect={() => setTheme(value)}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <Icon className="w-4 h-4 text-[var(--muted-foreground)]" />
            <span className="flex-1">
              <span className="block text-sm font-medium">{label}</span>
              <span className="block text-[11px] text-[var(--muted-foreground)]">{hint}</span>
            </span>
            {theme === value && <Check className="w-4 h-4 text-[var(--primary)]" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ThemeToggle;
