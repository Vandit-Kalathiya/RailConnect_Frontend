import React from 'react';
import { ShieldCheck, CheckCircle2, RotateCcw, Lock } from 'lucide-react';

export const BookingAddons = ({
  isFreeCancellationOpted,
  setIsFreeCancellationOpted,
  passengersCount = 1
}) => {
  const protectionFee = 99 * passengersCount;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-4 transition-colors">
      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        Travel Protection & Value Benefits
      </h4>

      {/* Free Cancellation Toggle Card */}
      <div
        onClick={() => setIsFreeCancellationOpted(!isFreeCancellationOpted)}
        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
          isFreeCancellationOpted
            ? 'bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600 ring-1 ring-emerald-500/20'
            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
              Zero-Deduction Free Cancellation Assurance
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-200 uppercase tracking-wider">
              Recommended
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Get 100% instant refund directly to your account or RailConnect Credits with NO standard railway clerkage deduction if cancelled before chart preparation.
          </p>
        </div>

        <div className="text-right shrink-0">
          <span className="text-xs font-mono font-extrabold text-slate-900 dark:text-white block">
            +₹{protectionFee}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium block">
            (₹99/passenger)
          </span>
          <div className="mt-1 flex justify-end">
            <div
              className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                isFreeCancellationOpted
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
              }`}
            >
              {isFreeCancellationOpted && <CheckCircle2 className="w-3.5 h-3.5" />}
            </div>
          </div>
        </div>
      </div>

      {/* Complimentary Travel Insurance */}
      <div className="flex items-center justify-between p-3.5 bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 rounded-2xl text-xs">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <div>
            <span className="font-bold text-blue-900 dark:text-blue-200 block">Complimentary PRS Travel Insurance</span>
            <span className="text-[11px] text-blue-700 dark:text-blue-400">Cover up to ₹10,00,000 per passenger included free.</span>
          </div>
        </div>
        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">FREE</span>
      </div>
    </div>
  );
};
