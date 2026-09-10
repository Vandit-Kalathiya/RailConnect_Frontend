import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { StationAutocomplete } from './StationAutocomplete.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { TRAVEL_CLASSES, QUOTA_TYPES } from '../../constants/index.js';
import { 
  ArrowLeftRight, 
  Calendar, 
  ShieldCheck, 
  Sparkles, 
  Zap, 
  Search,
  CheckCircle2, 
  Clock,
  Layers,
  Flame,
  TrendingDown,
  TrendingUp
} from 'lucide-react';

export const HeroSearch = () => {
  const { searchParams, setSearchParams } = useBooking();
  const { setCurrentView } = useUI();

  const [fromStation, setFromStation] = useState(searchParams.fromStation);
  const [toStation, setToStation] = useState(searchParams.toStation);
  const [journeyDate, setJourneyDate] = useState(searchParams.journeyDate || '2026-08-28');
  const [travelClass, setTravelClass] = useState(searchParams.travelClass || 'ALL');
  const [quota, setQuota] = useState(searchParams.quota || 'GN');
  const [isSwapping, setIsSwapping] = useState(false);

  const handleSwapStations = () => {
    setIsSwapping(true);
    const temp = fromStation;
    setFromStation(toStation);
    setToStation(temp);
    setTimeout(() => setIsSwapping(false), 300);
  };

  const handleQuickDate = (offsetDays) => {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const dateStr = date.toISOString().split('T')[0];
    setJourneyDate(dateStr);
  };

  // Determine dynamic demand badge for selected date
  const getDemandSurgeInfo = (dateStr) => {
    if (!dateStr) return { label: 'Regular Demand', badge: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300', icon: <Clock className="w-3 h-3 text-blue-500" /> };
    const day = new Date(dateStr).getDay();
    if (day === 5 || day === 0) { // Friday or Sunday
      return { label: 'Peak Travel • Fast Filling', badge: 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900', icon: <Flame className="w-3 h-3 text-rose-500" /> };
    } else if (day === 6) {
      return { label: 'Weekend Rush', badge: 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900', icon: <TrendingUp className="w-3 h-3 text-amber-500" /> };
    } else {
      return { label: 'Optimal Availability • Low Surge', badge: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900', icon: <TrendingDown className="w-3 h-3 text-emerald-500" /> };
    }
  };

  const demandInfo = getDemandSurgeInfo(journeyDate);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({
      fromStation,
      toStation,
      journeyDate,
      travelClass,
      quota,
      passengersCount: 1
    });
    setCurrentView('SEARCH_RESULTS');
  };

  return (
    <div className="w-full relative">
      {/* Background Decorative Glow */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-full max-w-4xl h-64 bg-gradient-to-r from-blue-500/15 dark:from-blue-600/15 via-indigo-500/15 dark:via-indigo-600/15 to-cyan-500/15 dark:to-cyan-600/15 blur-3xl pointer-events-none rounded-full" />

      <div className="relative max-w-5xl mx-auto">
        {/* Main Glassmorphic Search Panel */}
        <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl shadow-slate-200/50 dark:shadow-none transition-colors">
          {/* Top Quota Selection Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-1 shrink-0">
                Quota:
              </span>
              {QUOTA_TYPES.map((q) => (
                <button
                  key={q.code}
                  type="button"
                  onClick={() => setQuota(q.code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    quota === q.code
                      ? 'bg-blue-600 dark:bg-blue-500 text-white shadow-sm shadow-blue-500/30 ring-2 ring-blue-500/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>100% PRS Guaranteed Ticket Verification</span>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSearchSubmit} className="mt-5 space-y-5">
            {/* Stations Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end relative">
              {/* Origin Station */}
              <div className="lg:col-span-5">
                <StationAutocomplete
                  label="From Station"
                  value={fromStation}
                  onChange={setFromStation}
                  placeholder="Departure station or city..."
                />
              </div>

              {/* Swap Button (180deg animated rotation) */}
              <div className="lg:col-span-2 flex justify-center items-center py-1 lg:py-0 -my-2 lg:my-0 z-10">
                <button
                  type="button"
                  onClick={handleSwapStations}
                  className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 shadow-md flex items-center justify-center transition-all cursor-pointer group active:scale-90"
                  title="Swap Origin and Destination Stations"
                >
                  <ArrowLeftRight className={`w-4 h-4 transition-transform duration-300 ${isSwapping ? 'rotate-180 text-blue-600' : 'group-hover:rotate-180'}`} />
                </button>
              </div>

              {/* Destination Station */}
              <div className="lg:col-span-5">
                <StationAutocomplete
                  label="To Station"
                  value={toStation}
                  onChange={setToStation}
                  placeholder="Destination station or city..."
                />
              </div>
            </div>

            {/* Travel Class Filter Chips */}
            <div className="space-y-1.5 pt-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Select Travel Class:
              </label>
              <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
                {TRAVEL_CLASSES.map((cls) => {
                  const isSelected = travelClass === cls.code;
                  return (
                    <button
                      key={cls.code}
                      type="button"
                      onClick={() => setTravelClass(cls.code)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 border ${
                        isSelected
                          ? 'bg-blue-600 dark:bg-blue-500 text-white border-blue-600 dark:border-blue-500 shadow-sm shadow-blue-500/30'
                          : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Layers className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-blue-500'}`} />
                      <span>{cls.code === 'ALL' ? 'All Classes' : cls.code}</span>
                      {cls.code !== 'ALL' && (
                        <span className={`text-[10px] font-normal ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                          ({cls.label.split(' ')[0]})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Journey Date & Submit CTA Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end pt-1">
              {/* Date of Journey with Dynamic Demand Badge */}
              <div className="lg:col-span-8 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Date of Journey
                  </label>
                  <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${demandInfo.badge}`}>
                    {demandInfo.icon}
                    <span>{demandInfo.label}</span>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 pointer-events-none">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <input
                    type="date"
                    required
                    value={journeyDate}
                    onChange={(e) => setJourneyDate(e.target.value)}
                    className="w-full h-12 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100/70 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-2xl pl-10 pr-3.5 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 dark:focus:border-blue-500 transition-all cursor-pointer"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="sm:col-span-2 lg:col-span-4">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full h-12 shadow-lg shadow-blue-500/25 text-sm font-bold"
                  rightIcon={<Search className="w-4 h-4" />}
                >
                  Search Available Trains
                </Button>
              </div>
            </div>

            {/* Quick Date Shortcut Pills & PRS Sync Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-slate-400 dark:text-slate-500 font-medium">Quick Dates:</span>
                <button
                  type="button"
                  onClick={() => handleQuickDate(0)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-700 dark:hover:text-blue-300 hover:border-blue-200 dark:hover:border-blue-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold cursor-pointer transition-all active:scale-95"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDate(1)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-700 dark:hover:text-blue-300 hover:border-blue-200 dark:hover:border-blue-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold cursor-pointer transition-all active:scale-95"
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDate(2)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-700 dark:hover:text-blue-300 hover:border-blue-200 dark:hover:border-blue-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold cursor-pointer transition-all active:scale-95"
                >
                  Day After
                </button>
              </div>

              <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Free Cancellation
                </span>
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-violet-500" /> AI Intelligent Allocation
                </span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HeroSearch;
