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
          ? 'bg-rose-50 border-rose-200 text-rose-800'
          : isHoldExpiringSoon
          ? 'bg-amber-50 border-amber-300 text-amber-900 animate-pulse'
          : 'bg-blue-50/80 border-blue-200 text-blue-950'
      }`}
    >
      <div className="flex items-center gap-3 text-xs">
        {isHoldExpiringSoon ? (
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
        ) : (
          <Clock className="w-5 h-5 text-blue-600 shrink-0" />
        )}
        <div>
          <span className="font-bold block text-sm">
            {isHoldExpired ? 'Seat Hold Expired' : 'Berths Temporarily Held (Locked)'}
          </span>
          <span className="text-[11px] text-slate-500 font-medium">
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
              ? 'bg-amber-100 text-amber-800 border-amber-300'
              : 'bg-white text-blue-700 border-blue-200 shadow-xs'
          }`}
        >
          {formatSeatHoldTime()}
        </span>
      </div>
    </div>
  );
};
