
import { Users, Cpu } from "lucide-react";

export const JourneySummaryCard = ({
  selectedTrain,
  selectedClass,
  selectedCoach,
  passengers,
  searchParams
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-4 transition-colors">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
              {selectedTrain?.trainNumber}
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {selectedTrain?.trainName}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Class: <strong className="text-teal-700 dark:text-teal-300 font-bold">{selectedClass}</strong> • Quota: <strong className="text-slate-700 dark:text-slate-300">{searchParams.quota}</strong>
          </p>
        </div>

        <span className="text-xs font-mono font-bold bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-900 px-3 py-1 rounded-full tabular-nums">
          {searchParams.journeyDate}
        </span>
      </div>

      {/* Route Stops Grid */}
      <div className="grid grid-cols-3 gap-2 py-2 items-center text-center">
        <div className="text-left">
          <span className="text-lg sm:text-xl font-mono font-extrabold text-slate-900 dark:text-white block tabular-nums">
            {selectedTrain?.departureTime}
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
            {selectedTrain?.fromStation?.city} ({selectedTrain?.fromStation?.code})
          </span>
          <span className="text-[11px] text-slate-400 block truncate">
            {selectedTrain?.fromStation?.name}
          </span>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400 mb-1 tabular-nums">{selectedTrain?.duration}</span>
          <div className="w-full h-[2px] bg-slate-200 dark:bg-slate-700 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-teal-600 dark:bg-teal-400 ring-2 ring-white dark:ring-slate-900"></div>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium">Direct Express</span>
        </div>

        <div className="text-right">
          <span className="text-lg sm:text-xl font-mono font-extrabold text-slate-900 dark:text-white block tabular-nums">
            {selectedTrain?.arrivalTime}
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
            {selectedTrain?.toStation?.city} ({selectedTrain?.toStation?.code})
          </span>
          <span className="text-[11px] text-slate-400 block truncate">
            {selectedTrain?.toStation?.name}
          </span>
        </div>
      </div>

      {/* Passengers and Berths Preview */}
      <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <span className="text-slate-700 dark:text-slate-300 font-semibold">
            {passengers.length} Passenger{passengers.length > 1 ? 's' : ''}:
          </span>
          <span className="text-slate-900 dark:text-white font-bold">
            {passengers.map((p) => p.name || 'Passenger').join(', ')}
          </span>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs">
          <Cpu className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span className="text-slate-500 dark:text-slate-400">Allocation:</span>
          <span className="font-bold bg-teal-50 dark:bg-teal-950 px-2 py-0.5 rounded border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 tabular-nums">
            Target Coach {selectedCoach || 'B2'} • Auto-Assigned on Payment
          </span>
        </div>
      </div>
    </div>
  );
};

export default JourneySummaryCard;
