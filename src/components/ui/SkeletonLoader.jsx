import { cn } from '../../utils/cn.js';
import { Button } from './Button.jsx';

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn('animate-pulse rounded-xl bg-muted/80', className)}
      {...props}
    />
  );
}

export const TrainCardSkeleton = () => {
  return (
    <div className="bg-card border border-border rounded-2xl p-3 sm:p-4 animate-pulse space-y-3 shadow-xs">
      <div className="flex items-center justify-between pb-2 border-b border-border/60">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-14 rounded-md" />
          <Skeleton className="h-5 w-48 rounded" />
          <Skeleton className="h-4 w-20 rounded" />
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-6 w-16 rounded-lg" />
          <Skeleton className="h-6 w-16 rounded-lg" />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-4 min-w-[260px]">
          <div className="space-y-1">
            <Skeleton className="h-6 w-14" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex flex-col items-center gap-1 w-24">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-1 w-full rounded-full" />
          </div>
          <div className="space-y-1 text-right">
            <Skeleton className="h-6 w-14" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-1">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-24 rounded-xl" />
          ))}
        </div>

        <Skeleton className="h-9 w-32 rounded-xl" />
      </div>
    </div>
  );
};

export const SkeletonLoader = ({ count, className }) => {
  if (className) {
    return <Skeleton className={className} />;
  }

  const itemsCount = count || 3;
  return (
    <div className="space-y-4">
      {Array.from({ length: itemsCount }).map((_, i) => (
        <TrainCardSkeleton key={i} />
      ))}
    </div>
  );
};

export const EmptyState = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  className = ''
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-card border border-dashed border-border rounded-3xl shadow-xs',
        className
      )}
    >
      {icon && (
        <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/70 text-primary mb-4 border border-teal-200 dark:border-teal-900">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-bold text-foreground mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-md mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {actionText && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default SkeletonLoader;
