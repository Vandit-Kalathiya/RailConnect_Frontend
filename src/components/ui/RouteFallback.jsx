import { motion } from 'framer-motion';
import { Skeleton } from './SkeletonLoader.jsx';
import { EASE_OUT, DUR } from '../../lib/motion.js';

/**
 * Suspense fallback for lazily-loaded routes.
 *
 * Replaces the previous bare "Loading your workspace…" text with a neutral
 * page-shaped skeleton: a header bar and a content block. It is intentionally
 * generic because it renders before we know which route is arriving, but it
 * still reserves roughly the right vertical space so the swap to real content
 * does not jump.
 *
 * The brand mark pulses to signal liveness without a spinner — a spinner on a
 * route that usually resolves in <100ms reads as slower than a quiet skeleton.
 */
export function RouteFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-[60vh] w-full bg-[var(--background)] px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mx-auto w-full max-w-5xl space-y-6">
        {/* Brand pulse */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: DUR.base, ease: EASE_OUT }}
          className="flex items-center gap-2.5"
        >
          <motion.span
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-2 h-2 rounded-full bg-[var(--primary)]"
          />
          <span className="text-xs font-semibold text-[var(--muted-foreground)] tracking-wide">
            Loading
          </span>
        </motion.div>

        {/* Header block */}
        <div className="space-y-3">
          <Skeleton rounded="rounded-lg" className="h-7 w-56" />
          <Skeleton rounded="rounded-md" className="h-3.5 w-80 max-w-full" />
        </div>

        {/* Content block */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <Skeleton rounded="rounded-lg" className="h-5 w-40" />
            <Skeleton rounded="rounded-xl" className="h-40 w-full" />
            <div className="space-y-2">
              <Skeleton rounded="rounded-md" className="h-3 w-full" />
              <Skeleton rounded="rounded-md" className="h-3 w-5/6" />
              <Skeleton rounded="rounded-md" className="h-3 w-2/3" />
            </div>
          </div>
          <div className="space-y-5">
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <Skeleton rounded="rounded-md" className="h-3 w-24" />
              <Skeleton rounded="rounded-lg" className="h-6 w-20" />
            </div>
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <Skeleton rounded="rounded-md" className="h-3 w-28" />
              <Skeleton rounded="rounded-lg" className="h-6 w-16" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RouteFallback;
