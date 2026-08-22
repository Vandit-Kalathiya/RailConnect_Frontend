import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { StationAutocomplete } from './StationAutocomplete.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { TRAIN_CLASSES, QUOTAS } from '../../constants/index.js';
import { 
  ArrowLeftRight, 
  Calendar, 
  Users, 
  ShieldCheck, 
  Sparkles, 
  Zap, 
  Search,
  CheckCircle2, 
  Clock,
  Layers
} from 'lucide-react';

export const HeroSearch = () => {
  const { searchParams, setSearchParams } = useBooking();
  const { setCurrentView, setIsAICopilotOpen } = useUI();

  const [fromStation, setFromStation] = useState(searchParams.fromStation);
  const [toStation, setToStation] = useState(searchParams.toStation);
  const [journeyDate, setJourneyDate] = useState(searchParams.journeyDate || '2026-08-22');
  const [travelClass, setTravelClass] = useState(searchParams.travelClass || 'ALL');
  const [quota, setQuota] = useState(searchParams.quota || 'GN');

  const handleSwapStations = () => {
    const temp = fromStation;
    setFromStation(toStation);
    setToStation(temp);
  };

  const handleQuickDate = (offsetDays) => {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const dateStr = date.toISOString().split('T')[0];
    setJourneyDate(dateStr);
  };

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

  const classOptions = [
    { value: 'ALL', label: 'All Classes', badge: 'Popular', sublabel: 'Vande Bharat / AC / Sleeper' },
    ...Object.entries(TRAIN_CLASSES).map(([code, val]) => ({
      value: code,
      label: `${val.name} (${code})`,
      badge: code,
      sublabel: `${val.berthsPerCoach || 72} berths capacity`
    }))
  ];

  return (
    <div className="w-full relative">
      {/* Background Decorative Blur Orbs */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-full max-w-4xl h-64 bg-gradient-to-r from-blue-400/10 dark:from-blue-600/10 via-indigo-400/10 dark:via-indigo-600/10 to-sky-400/10 dark:to-sky-600/10 blur-3xl pointer-events-none rounded-full" />

      <div className="relative max-w-5xl mx-auto">
        {/* Main Search Panel Container */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none transition-colors">
          {/* Top Quick Quotas & Class Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-1">
                Booking Type:
              </span>
              {Object.entries(QUOTAS).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setQuota(key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    quota === key
                      ? 'bg-blue-600 dark:bg-blue-500 text-white shadow-sm shadow-blue-500/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {val.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>100% Guaranteed Refund Protected</span>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSearchSubmit} className="mt-6 space-y-6">
            {/* Stations Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end relative">
              {/* Origin Station */}
              <div className="lg:col-span-5">
                <StationAutocomplete
                  label="From Station"
                  value={fromStation}
                  onChange={setFromStation}
                  placeholder="Departure city or station..."
                />
              </div>

              {/* Swap Button (Centered cleanly with inputs) */}
              <div className="lg:col-span-2 flex justify-center items-center py-1 lg:py-0 -my-2 lg:my-0 z-10">
                <button
                  type="button"
                  onClick={handleSwapStations}
                  className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 shadow-md flex items-center justify-center transition-all cursor-pointer group active:scale-90"
                  title="Swap Origin and Destination"
                >
                  <ArrowLeftRight className="w-4 h-4 group-hover:rotate-180 transition-transform duration-300" />
                </button>
              </div>

              {/* Destination Station */}
              <div className="lg:col-span-5">
                <StationAutocomplete
                  label="To Station"
                  value={toStation}
                  onChange={setToStation}
                  placeholder="Destination city or station..."
                />
              </div>
            </div>

            {/* Dates & Preferences Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
              {/* Departure Date */}
              <div className="lg:col-span-5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                  Date of Journey
                </label>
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

              {/* Travel Class - Custom Dropdown */}
              <div className="lg:col-span-4">
                <Select
                  label="Preferred Class"
                  size="lg"
                  value={travelClass}
                  onChange={(e) => setTravelClass(e.target.value)}
                  options={classOptions}
                  leftIcon={<Layers className="w-4 h-4" />}
                />
              </div>

              {/* Submit CTA */}
              <div className="sm:col-span-2 lg:col-span-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full h-12 shadow-lg shadow-blue-500/25 text-sm font-bold"
                  rightIcon={<Search className="w-4 h-4" />}
                >
                  Search Trains
                </Button>
              </div>
            </div>

            {/* Quick Date Shortcut Pills */}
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
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Free Cancellation Option
                </span>
                <span className="hidden sm:flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Live PRS Sync
                </span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
