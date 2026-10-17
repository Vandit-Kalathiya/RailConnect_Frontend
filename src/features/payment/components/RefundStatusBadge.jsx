import { RefundStatus } from '../types/payment.types.js';
import { Clock, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';

const STATUS_CONFIG = {
  [RefundStatus.REFUND_REQUESTED]: {
    label: 'Refund Requested',
    icon: Clock,
    classes: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900'
  },
  [RefundStatus.REFUND_PROCESSING]: {
    label: 'Refund in Progress',
    icon: RotateCcw,
    classes: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900'
  },
  [RefundStatus.REFUND_COMPLETED]: {
    label: 'Refund Completed',
    icon: CheckCircle2,
    classes: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900'
  },
  [RefundStatus.REFUND_FAILED]: {
    label: 'Refund Needs Attention',
    icon: AlertTriangle,
    classes: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900'
  }
};

export function RefundStatusBadge({ status, size = 'sm' }) {
  const norm = String(status || RefundStatus.REFUND_PROCESSING).toUpperCase();
  const config = STATUS_CONFIG[norm] || STATUS_CONFIG[RefundStatus.REFUND_PROCESSING];
  const Icon = config.icon;

  const sizeClasses = size === 'xs'
    ? 'text-[10px] px-2 py-0.5'
    : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-full border ${config.classes} ${sizeClasses}`}
    >
      <Icon className={size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{config.label}</span>
    </span>
  );
}
