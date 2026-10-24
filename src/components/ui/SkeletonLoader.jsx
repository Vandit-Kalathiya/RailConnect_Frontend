import { cn } from '../../utils/cn.js';
import { Button } from './Button.jsx';
import { motion } from 'framer-motion';
import { scaleIn } from '../../lib/motion.js';
import { useMotionSafe } from './Motion.jsx';

/* ===========================================================================
   Skeleton system
   ---------------------------------------------------------------------------
   A shimmer primitive plus surface-shaped compositions. Shapes mirror the real
   content they stand in for (same heights, same grid), so the swap to loaded
   content does not shift layout.

   Shimmer is CSS-driven (`.rc-skeleton`), which keeps it off the JS thread —
   important on the ops console where many skeletons render at once.
   =========================================================================== */

/** Base shimmer block. */
export function Skeleton({ className, rounded = 'rounded-xl', ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn('rc-skeleton', rounded, className)}
      {...props}
    />
  );
}

/** Multi-line text skeleton. Last line is short, like real prose. */
export function SkeletonText({ lines = 3, className, lineHeight = 'h-3' }) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          rounded="rounded-md"
          className={cn(lineHeight, i === lines - 1 ? 'w-2/3' : 'w-full')}
        />
      ))}
    </div>
  );
}

/** Stat tile — label, big value, delta. Used across ops dashboards. */
export function SkeletonStat({ className }) {
  return (
    <div
      className={cn(
        'bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 space-y-3',
        className
      )}
      aria-hidden="true"
    >
      <Skeleton rounded="rounded-md" className="h-3 w-24" />
      <Skeleton rounded="rounded-lg" className="h-7 w-20" />
      <Skeleton rounded="rounded-md" className="h-3 w-16" />
    </div>
  );
}

/** Data table skeleton with a header row and body rows. */
export function SkeletonTable({ rows = 6, columns = 5, className }) {
  return (
    <div
      className={cn(
        'bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden',
        className
      )}
      aria-hidden="true"
    >
      <div className="bg-[var(--surface-sunken)] border-b border-[var(--border)] px-4 py-3 flex gap-4">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} rounded="rounded-md" className="h-3 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-[var(--border)]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="px-4 py-3.5 flex gap-4 items-center">
            {Array.from({ length: columns }).map((_, c) => (
              <Skeleton
                key={c}
                rounded="rounded-md"
                className={cn('h-3.5 flex-1', c === 0 && 'max-w-[140px]')}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Card grid skeleton — dashboards and recommendation rails. */
export function SkeletonCardGrid({ count = 4, className, cardClassName }) {
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4', className)} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 space-y-3',
            cardClassName
          )}
        >
          <Skeleton rounded="rounded-lg" className="h-9 w-9" />
          <Skeleton rounded="rounded-md" className="h-3.5 w-3/4" />
          <Skeleton rounded="rounded-md" className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Original train-card skeleton, preserved for search results. */
export const TrainCardSkeleton = () => (
  <div
    className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-3 sm:p-4 space-y-3 shadow-[var(--shadow-sm)]"
    aria-hidden="true"
  >
    <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
      <div className="flex items-center gap-2">
        <Skeleton rounded="rounded-md" className="h-5 w-14" />
        <Skeleton className="h-5 w-48" />
        <Skeleton rounded="rounded-md" className="h-4 w-20" />
      </div>
      <div className="flex items-center gap-1.5">
        <Skeleton rounded="rounded-lg" className="h-6 w-16" />
        <Skeleton rounded="rounded-lg" className="h-6 w-16" />
      </div>
    </div>

    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
      <div className="flex items-center gap-4 min-w-[260px]">
        <div className="space-y-1">
          <Skeleton className="h-6 w-14" />
          <Skeleton rounded="rounded-md" className="h-3 w-16" />
        </div>
        <div className="flex flex-col items-center gap-1 w-24">
          <Skeleton rounded="rounded-md" className="h-3 w-12" />
          <Skeleton rounded="rounded-full" className="h-1 w-full" />
        </div>
        <div className="space-y-1 text-right">
          <Skeleton className="h-6 w-14" />
          <Skeleton rounded="rounded-md" className="h-3 w-16" />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-1">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-24" />
        ))}
      </div>

      <Skeleton className="h-9 w-32" />
    </div>
  </div>
);

/**
 * Generic loader.
 *
 * Kept backward-compatible with the original API (`count` / `className`) because
 * many call sites already depend on it.
 */
export const SkeletonLoader = ({ count, className }) => {
  if (className) {
    return <Skeleton className={className} />;
  }

  const itemsCount = count || 3;
  return (
    <div className="space-y-4" role="status" aria-label="Loading content">
      {Array.from({ length: itemsCount }).map((_, i) => (
        <TrainCardSkeleton key={i} />
      ))}
    </div>
  );
};

/**
 * Empty state with a gentle entrance.
 *
 * Motion here is deliberate but quiet: an empty state appearing is a *result*,
 * not a celebration, so it fades and rises rather than popping.
 */export const EmptyState = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  className = ''
}) => {
  const animate = useMotionSafe();

  const content = (
    <>
      {icon && (
        <div className="p-4 rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)] mb-4 border border-[var(--border)]">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--muted-foreground)] max-w-md mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {actionText && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionText}
        </Button>
      )}
    </>
  );

  const baseClass = cn(
    'flex flex-col items-center justify-center p-8 sm:p-12 text-center',
    'bg-[var(--card)] border border-dashed border-[var(--border)] rounded-3xl shadow-[var(--shadow-xs)]',
    className
  );

  if (!animate) {
    return <div className={baseClass}>{content}</div>;
  }

  return (
    <motion.div
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      className={baseClass}
    >
      {content}
    </motion.div>
  );
};

export default SkeletonLoader;
