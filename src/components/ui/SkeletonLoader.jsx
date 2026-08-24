import React from 'react';

export const TrainCardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 animate-pulse space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          <div className="h-3 w-28 bg-slate-100 dark:bg-slate-800/60 rounded-md"></div>
        </div>
        <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
      </div>

      <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 items-center">
        <div className="space-y-1.5">
          <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          <div className="h-3 w-24 bg-slate-100 dark:bg-slate-800/60 rounded-md"></div>
        </div>
        <div className="flex flex-col items-center space-y-1.5">
          <div className="h-3 w-20 bg-slate-100 dark:bg-slate-800/60 rounded-md"></div>
          <div className="h-1 w-full bg-slate-200 dark:bg-slate-800 rounded-full"></div>
        </div>
        <div className="space-y-1.5 text-right flex flex-col items-end">
          <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          <div className="h-3 w-24 bg-slate-100 dark:bg-slate-800/60 rounded-md"></div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800"></div>
        ))}
      </div>
    </div>
  );
};

export const SkeletonLoader = ({ count, className, children }) => {
  if (className) {
    return <div className={`bg-slate-200 dark:bg-slate-800 animate-pulse ${className}`} />;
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
    <div className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs ${className}`}>
      {icon && <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 mb-4 border border-blue-100 dark:border-blue-900">{icon}</div>}
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{title}</h3>
      {description && <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">{description}</p>}
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-all cursor-pointer shadow-md shadow-blue-500/20 active:scale-[0.98]"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default SkeletonLoader;
