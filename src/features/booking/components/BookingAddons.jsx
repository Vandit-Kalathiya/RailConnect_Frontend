import React from 'react';
import { ShieldCheck, CheckCircle2, RotateCcw, Lock } from 'lucide-react';

export const BookingAddons = ({
  isFreeCancellationOpted,
  setIsFreeCancellationOpted,
  passengersCount = 1
}) => {
  const protectionFee = 99 * passengersCount;

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-4">
      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-emerald-600" />
        Travel Protection & Value Benefits
      </h4>

      {/* Free Cancellation Toggle Card */}
      <div
        onClick={() => setIsFreeCancellationOpted(!isFreeCancellationOpted)}
        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
          isFreeCancellationOpted
            ? 'bg-emerald-50/60 border-emerald-400 ring-1 ring-emerald-500/20'
            : 'bg-slate-50 border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs sm:text-sm text-slate-900">
              Zero-Deduction Free Cancellation Assurance
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider">
              Recommended
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Get 100% instant refund directly to your account or RailConnect Credits with NO standard railway clerkage deduction if cancelled before chart preparation.
          </p>
        </div>

        <div className="text-right shrink-0">
          <span className="text-xs font-mono font-extrabold text-slate-900 block">
            +₹{protectionFee}
          </span>
          <span className="text-[10px] text-slate-400 font-medium block">
            (₹99/passenger)
          </span>
          <div className="mt-1 flex justify-end">
            <div
              className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                isFreeCancellationOpted
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-300 bg-white'
              }`}
            >
              {isFreeCancellationOpted && <CheckCircle2 className="w-3.5 h-3.5" />}
            </div>
          </div>
        </div>
      </div>

      {/* Complimentary Travel Insurance */}
      <div className="flex items-center justify-between p-3.5 bg-blue-50/60 border border-blue-200/80 rounded-2xl text-xs">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-blue-600" />
          <div>
            <span className="font-bold text-blue-900 block">Complimentary PRS Travel Insurance</span>
            <span className="text-[11px] text-blue-700">Cover up to ₹10,00,000 per passenger included free.</span>
          </div>
        </div>
        <span className="font-mono font-bold text-emerald-600">FREE</span>
      </div>
    </div>
  );
};
