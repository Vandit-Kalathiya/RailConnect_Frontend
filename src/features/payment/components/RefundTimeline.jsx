import { completedRefundTotal } from '../utils/refundSummary.js';
import { formatMoney } from '../utils/moneyFormatter.js';
import { RefundStatusBadge } from './RefundStatusBadge.jsx';
import { RotateCcw } from 'lucide-react';

export function RefundTimeline({
  totalPaid,
  refunds = []
}) {
  const cumulativeRefunded = completedRefundTotal(refunds);

  const hasTotal = totalPaid != null && Number.isFinite(Number(totalPaid));
  const remainingPaid = hasTotal ? Math.max(0, Number(totalPaid) - cumulativeRefunded) : null;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <RotateCcw className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>Cancellation & Refund Summary</span>
        </h4>
        {refunds.length > 0 && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {refunds.length} Refund Event{refunds.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* 3-Column Balance Overview */}
      <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
            Total Paid
          </span>
          <span className="text-sm font-mono font-bold text-slate-900 dark:text-white">
            {hasTotal ? formatMoney(totalPaid) : 'Unavailable'}
          </span>
        </div>

        <div className="border-x border-slate-200 dark:border-slate-700/60 px-1">
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider block">
            Refunded
          </span>
          <span className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">
            {formatMoney(cumulativeRefunded)}
          </span>
        </div>

        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
            Net Remaining
          </span>
          <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300">
            {hasTotal ? formatMoney(remainingPaid) : 'Unavailable'}
          </span>
        </div>
      </div>

      {/* Itemized Refund Events */}
      {refunds.length > 0 ? (
        <div className="space-y-3 pt-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
            Refund History & SLA Tracker
          </span>

          <div className="space-y-2.5">
            {refunds.map((ref, idx) => (
              <div
                key={ref.id || idx}
                className="p-3 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-xs flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-slate-900 dark:text-white text-sm">
                      {formatMoney(ref.amount)}
                    </span>
                    <RefundStatusBadge status={ref.status} size="xs" />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {ref.reason || 'Ticket Cancellation Refund'}
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono block">
                    Ref: {ref.gatewayRefundId || ref.id}
                  </span>
                </div>

                <div className="text-right shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                  {ref.createdAt ? new Date(ref.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Recent'}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
          No refund records were returned for this booking.
        </p>
      )}

      {/* SLA Policy Note */}
      <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
        Processing refunds are not included in the completed refund total. Settlement timing depends on the payment provider and bank.
      </p>
    </div>
  );
}
