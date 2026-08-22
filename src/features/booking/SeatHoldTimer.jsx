import React from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { Clock, AlertTriangle, ShieldCheck } from 'lucide-react';

export const SeatHoldTimer = () => {
  const { seatHoldTime, formatSeatHoldTime, isHoldExpiringSoon, isHoldExpired } = useBooking();

  if (seatHoldTime <= 0) return null;

  return (
    <div
      className={`px-4 py-3 rounded-2xl border flex items-center justify-between transition-all duration-300 shadow-xs ${
        isHoldExpired
          ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300'
          : isHoldExpiringSoon
          ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-900 text-amber-900 dark:text-amber-300 animate-pulse'
          : 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900 text-blue-950 dark:text-blue-200'
      }`}
    >
      <div className="flex items-center gap-3 text-xs">
        {isHoldExpiringSoon ? (
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
        ) : (
          <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
        )}
        <div>
          <span className="font-bold block text-sm">
            {isHoldExpired ? 'Seat Hold Expired' : 'Berths Temporarily Held (Locked)'}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            {isHoldExpired
              ? 'Please re-select berths to renew session hold'
              : 'Reserved exclusively for your checkout session'}
          </span>
        </div>
      </div>

      <div className="text-right">
        <span
          className={`font-mono text-sm sm:text-base font-extrabold px-3 py-1.5 rounded-xl border rc-number ${
            isHoldExpiringSoon
              ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-800'
              : 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 shadow-xs'
          }`}
        >
          {formatSeatHoldTime()}
        </span>
      </div>
    </div>
  );
};
