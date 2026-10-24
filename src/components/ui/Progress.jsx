import * as React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '../../utils/cn.js';

/**
 * Progress bar.
 *
 * The fill uses a transform rather than a width transition, so animating it stays
 * on the compositor. `indeterminate` renders a travelling sheen for work whose
 * duration is unknown — better than a fake percentage, which implies precision
 * the app does not have.
 */
export const Progress = React.forwardRef(
  ({ className, value, indicatorClassName, indeterminate = false, ...props }, ref) => {
    const pct = Math.max(0, Math.min(100, Number(value) || 0));

    return (
      <ProgressPrimitive.Root
        ref={ref}
        value={indeterminate ? undefined : pct}
        className={cn(
          'relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--muted)]',
          className
        )}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={cn(
            'h-full w-full flex-1 bg-[var(--primary)]',
            indeterminate
              ? 'rc-progress-indeterminate'
              : 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none',
            indicatorClassName
          )}
          style={indeterminate ? undefined : { transform: `translateX(-${100 - pct}%)` }}
        />
      </ProgressPrimitive.Root>
    );
  }
);
Progress.displayName = ProgressPrimitive.Root.displayName;
export default Progress;
