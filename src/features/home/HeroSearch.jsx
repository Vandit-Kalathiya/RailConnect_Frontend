import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { StationAutocomplete } from './StationAutocomplete.jsx';
import { Button } from '../../components/ui/Button.jsx';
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
  Clock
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

  return (
    <div className="w-full relative">
      {/* Background Decorative Blur Orbs */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-full max-w-4xl h-64 bg-gradient-to-r from-blue-400/10 via-indigo-400/10 to-sky-400/10 blur-3xl pointer-events-none rounded-full" />

      <div className="relative max-w-5xl mx-auto">
        {/* Main Search Panel Container */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-8 shadow-xl shadow-slate-200/50">
          {/* Top Quick Quotas & Class Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                Booking Type:
              </span>
              {Object.entries(QUOTAS).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setQuota(key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    quota === key
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  {val.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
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
                  className="w-11 h-11 rounded-2xl bg-white hover:bg-blue-50 border-2 border-slate-200 hover:border-blue-300 text-slate-600 hover:text-blue-600 shadow-md flex items-center justify-center transition-all cursor-pointer group active:scale-90"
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
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Date of Journey
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <input
                    type="date"
                    required
                    value={journeyDate}
                    onChange={(e) => setJourneyDate(e.target.value)}
                    className="w-full h-12 bg-slate-50 hover:bg-slate-100/70 text-slate-900 border border-slate-200 rounded-2xl pl-10 pr-3.5 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all cursor-pointer"
                  />
                </div>
              </div>

              {/* Travel Class */}
              <div className="lg:col-span-4">
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Preferred Class
                </label>
                <select
                  value={travelClass}
                  onChange={(e) => setTravelClass(e.target.value)}
                  className="w-full h-12 bg-slate-50 hover:bg-slate-100/70 text-slate-900 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all cursor-pointer"
                >
                  <option value="ALL">All Classes (Vande Bharat / AC / SL)</option>
                  {Object.entries(TRAIN_CLASSES).map(([code, val]) => (
                    <option key={code} value={code}>
                      {code} - {val.name}
                    </option>
                  ))}
                </select>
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
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-slate-400 font-medium">Quick Dates:</span>
                <button
                  type="button"
                  onClick={() => handleQuickDate(0)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200/80 text-slate-700 font-semibold cursor-pointer transition-all active:scale-95"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDate(1)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200/80 text-slate-700 font-semibold cursor-pointer transition-all active:scale-95"
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDate(2)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200/80 text-slate-700 font-semibold cursor-pointer transition-all active:scale-95"
                >
                  Day After
                </button>
              </div>

              <div className="flex items-center gap-3 text-slate-500">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Free Cancellation Option
                </span>
                <span className="hidden sm:flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-600" /> Live PRS Sync
                </span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
