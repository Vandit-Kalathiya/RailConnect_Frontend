import { cva } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-white shadow-xs',
        primary: 'border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200',
        secondary: 'border-border bg-secondary text-secondary-foreground',
        destructive: 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-200',
        error: 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-200',
        outline: 'border-border text-foreground',
        success: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-200',
        warning: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200',
        info: 'border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-200',
        neutral: 'border-border bg-muted text-muted-foreground',
        ai: 'border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
      },
      size: {
        sm: 'text-[11px] px-2 py-0.5 gap-1',
        md: 'text-xs px-2.5 py-1 gap-1.5',
        lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'md'
    }
  }
);
