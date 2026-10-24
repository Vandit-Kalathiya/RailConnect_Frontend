import { cva } from 'class-variance-authority';

/**
 * Button variants.
 *
 * Every colour here resolves through a semantic token, so light and dark are
 * handled by the token layer rather than by `dark:` overrides scattered across
 * call sites. Hover always moves toward the theme's `--primary-hover`, which is
 * *darker* in light mode and *brighter* in dark mode — the previous hardcoded
 * `hover:bg-[#115E59]` made dark-mode buttons darken on hover and read as
 * disabled.
 */
export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center whitespace-nowrap text-sm font-semibold',
    'ring-offset-background transition-all',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer',
    // Press feedback: a small scale-down on :active. Transform-only, so it stays
    // on the compositor and never triggers layout on a dense page.
    'active:scale-[0.97] motion-reduce:active:scale-100',
    'transition-[background-color,color,border-color,box-shadow,transform]'
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)] shadow-sm',
        primary: 'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)] shadow-sm',
        destructive: 'bg-[var(--danger)] text-white hover:brightness-110 active:brightness-95 shadow-sm',
        danger: 'bg-[var(--danger)] text-white hover:brightness-110 active:brightness-95 shadow-sm',
        outline: 'border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] hover:border-[var(--border-strong)]',
        secondary: 'bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:bg-[var(--secondary-hover)] border border-[var(--border)]',
        ghost: 'text-[var(--foreground)]/85 hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]',
        link: 'text-[var(--primary)] underline-offset-4 hover:underline p-0 h-auto font-normal',
        accent: 'bg-[var(--wayfinding)] text-white hover:brightness-110 active:brightness-95 shadow-sm',
        success: 'bg-[var(--success)] text-white hover:brightness-110 active:brightness-95 shadow-sm'
      },
      size: {
        default: 'min-h-11 h-11 px-4 py-2 rounded-xl gap-2',
        sm: 'min-h-9 h-9 rounded-lg px-3 text-xs gap-1.5',
        md: 'min-h-11 h-11 px-4 py-2 rounded-xl gap-2',
        lg: 'min-h-12 h-12 rounded-xl px-6 text-base font-bold gap-2.5',
        icon: 'h-10 w-10 min-h-10 min-w-10 rounded-xl p-0'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);
