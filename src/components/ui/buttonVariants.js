import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap text-sm font-semibold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-primary text-white hover:bg-[#115E59] active:bg-[#042F2E] shadow-sm',
        primary: 'bg-primary text-white hover:bg-[#115E59] active:bg-[#042F2E] shadow-sm',
        destructive: 'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm',
        danger: 'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm',
        outline: 'border border-border bg-background hover:bg-accent hover:text-accent-foreground text-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-[#CCFBF1] dark:hover:bg-[#1E3836] border border-border/60',
        ghost: 'text-foreground/80 hover:bg-accent hover:text-foreground',
        link: 'text-primary underline-offset-4 hover:underline p-0 h-auto font-normal',
        accent: 'bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white shadow-sm',
        success: 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm'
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
