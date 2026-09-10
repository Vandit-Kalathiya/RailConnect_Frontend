import React, { useEffect } from 'react';
import { useBooking } from '../../../context/BookingContext.jsx';
import { 
  Sparkles, 
  ShieldCheck, 
  Users, 
  Layers, 
  CheckCircle2, 
  Cpu, 
  Info,
  Clock
} from 'lucide-react';

export const AllocationForecastCard = () => {
  const {
    allocationPreview,
    isLoadingPreview,
    fetchAllocationPreview,
    selectedTrain,
    selectedClass,
    passengers,
    groupPreferences
  } = useBooking();

  useEffect(() => {
    fetchAllocationPreview();
  }, [fetchAllocationPreview]);

  const strategy = allocationPreview?.strategy || {
    title: 'Optimal Cluster (Same Coupe/Cabin)',
    badgeColor: 'emerald',
    description: 'Group contiguity heuristic applied to seat all passengers in the same bay.'
  };

  const hasSenior = passengers.some((p) => Number(p.age) >= 60 || p.isSeniorCitizen || p.isDifferentlyAbled);

  return (
    <div className="bg-gradient-to-br from-indigo-950/20 via-slate-900/40 to-blue-950/20 dark:from-indigo-950/40 dark:via-slate-900/60 dark:to-blue-950/40 border border-indigo-200/80 dark:border-indigo-800/80 rounded-3xl p-5 sm:p-6 shadow-md space-y-4">
      {/* Header with Strategy Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-indigo-100/50 dark:border-indigo-900/50">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center shadow-xs">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Intelligent Allocation Engine Forecast
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                AI Pre-Calculated
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Constraint-satisfaction engine will assign berths immediately upon successful payment.
            </p>
          </div>
        </div>

        {/* Strategy Badge */}
        <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>{strategy.title}</span>
        </div>
      </div>

      {/* Forecast Breakdown Details */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
            Target Coach
          </span>
          <span className="text-base font-mono font-extrabold text-slate-900 dark:text-white mt-0.5 block">
            Coach {allocationPreview?.forecastedCoach || 'B2'} ({selectedClass})
          </span>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 block">
            Contiguous Block Available
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
            Cluster Strategy
          </span>
          <span className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 block truncate">
            {groupPreferences.keepTogether ? 'Same Coupe Bay' : 'Optimal Distributed'}
          </span>
          <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold mt-0.5 block">
            {passengers.length} Berth(s) Clustered
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
            Accessibility Rules
          </span>
          <span className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 block truncate">
            {hasSenior ? 'Lower Berth Prioritized' : 'Standard Preference'}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">
            Hard Constraint Active
          </span>
        </div>
      </div>

      {/* Heuristic Explainability Bullets */}
      <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 space-y-1.5 text-xs text-indigo-950 dark:text-indigo-200">
        <div className="flex items-center gap-1.5 font-bold text-indigo-900 dark:text-indigo-300">
          <Info className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Allocation Engine Heuristics & Explainability:</span>
        </div>
        <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-600 dark:text-slate-300 pl-1">
          {allocationPreview?.explainability?.reasons?.map((reason, i) => (
            <li key={i}>{reason}</li>
          )) || (
            <>
              <li>Contiguity rule: Group of {passengers.length} passenger(s) mapped to Coach B2 central bay.</li>
              <li>{hasSenior ? 'Accessibility rule: Lower Berth reserved for elderly/disabled passenger.' : 'Preference optimization: Matched requested berth choices.'}</li>
              <li>Post-payment execution: Exact berth indices are assigned and rendered on the SVG coach map instantly.</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
};

export default AllocationForecastCard;
