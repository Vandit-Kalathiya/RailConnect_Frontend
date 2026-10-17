import { Calendar, Users, Clock, ArrowRight } from 'lucide-react';

export function PaymentSummaryCard({
  train,
  travelClass,
  journeyDate,
  passengers = [],
  pnr,
  seatHoldTime,
  isHoldExpired = false
}) {
  const trainNumber = train?.number || train?.trainNumber || '12952';
  const trainName = train?.name || train?.trainName || 'Mumbai Rajdhani Express';
  const fromCode = train?.fromStation?.code || train?.originStationCode || 'NDLS';
  const fromCity = train?.fromStation?.name || train?.originStationName || 'New Delhi';
  const toCode = train?.toStation?.code || train?.destinationStationCode || 'MMCT';
  const toCity = train?.toStation?.name || train?.destinationStationName || 'Mumbai Central';

  const formattedHoldTime = typeof seatHoldTime === 'number'
    ? `${Math.floor(seatHoldTime / 60)}:${(seatHoldTime % 60).toString().padStart(2, '0')}`
    : seatHoldTime;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
      {/* Header Route */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/80 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-900 tabular-nums">
            {trainNumber}
          </span>
          {pnr && (
            <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
              PNR: <span className="text-slate-900 dark:text-white tabular-nums">{pnr}</span>
            </span>
          )}
        </div>
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
          {trainName}
        </h3>
      </div>

      {/* Station Route Details */}
      <div className="flex items-center justify-between gap-2 py-3 px-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800/80">
        <div>
          <span className="text-xs font-mono font-bold text-slate-900 dark:text-white block">
            {fromCode}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[100px] block">
            {fromCity}
          </span>
        </div>

        <div className="flex flex-col items-center px-2 text-slate-400 dark:text-slate-500">
          <ArrowRight className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span className="text-[10px] font-mono font-bold text-slate-400">Direct</span>
        </div>

        <div className="text-right">
          <span className="text-xs font-mono font-bold text-slate-900 dark:text-white block">
            {toCode}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[100px] block">
            {toCity}
          </span>
        </div>
      </div>

      {/* Trip Meta Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-0.5">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-[11px]">Travel Date</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-white">
            {journeyDate || new Date().toISOString().split('T')[0]}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-0.5">
            <Users className="w-3.5 h-3.5" />
            <span className="text-[11px]">Class & Quota</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-white">
            {travelClass || '3A'} • General
          </span>
        </div>
      </div>

      {/* Passenger Chips */}
      {passengers && passengers.length > 0 && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-2">
            Passengers ({passengers.length})
          </span>
          <div className="space-y-1.5">
            {passengers.map((p, idx) => (
              <div
                key={p.id || idx}
                className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-slate-50/50 dark:bg-slate-800/30"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {p.fullName || p.name || `Passenger ${idx + 1}`}
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  {p.age}y, {p.gender?.[0] || 'M'} • {p.berthPreference || 'LB'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Seat Hold Session Alert */}
      {formattedHoldTime && (
        <div
          className={`p-3 rounded-2xl border text-xs flex items-center gap-2.5 transition-colors ${
            isHoldExpired
              ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300'
              : 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300'
          }`}
        >
          <Clock className="w-4 h-4 shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="font-bold block">
              {isHoldExpired ? 'Seat Hold Expired' : 'Seat Held for Payment'}
            </span>
            <span className="text-[11px] opacity-90 block">
              {isHoldExpired
                ? 'Your hold time has elapsed. Please re-check seat availability.'
                : `Complete transaction within ${formattedHoldTime} to secure your seats.`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
