import { ShieldCheck, Lock, CheckCircle2, RotateCcw } from 'lucide-react';

export function PaymentTrustBadges() {
  return (
    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-3">
      <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>Before you pay</span>
      </div>

      <ul className="space-y-1.5 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
        <li className="flex items-start gap-2">
          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>
            Check the amount and payment method before authorizing the payment.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>
            Never share your UPI PIN, bank password, or verification code in chat.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <RotateCcw className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>
            Review the cancellation terms for your booking. Track any refund from My trips.
          </span>
        </li>
      </ul>
    </div>
  );
}
