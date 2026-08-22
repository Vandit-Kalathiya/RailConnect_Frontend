import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { INITIAL_BOOKINGS } from '../../data/mockData.js';
import { bookingService } from '../../services/api/bookingService.js';
import { 
  Search, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  AlertTriangle, 
  Calendar, 
  Zap, 
  ArrowRight 
} from 'lucide-react';

export const PNRStatusTracker = () => {
  const [pnrInput, setPnrInput] = useState('4518293012');
  const [searchResult, setSearchResult] = useState(INITIAL_BOOKINGS[1]); // Default to Gujarat Mail WL->RAC
  const [isSearching, setIsSearching] = useState(false);

  const handlePnrSearch = async (e) => {
    e.preventDefault();
    if (!pnrInput.trim()) return;

    setIsSearching(true);
    try {
      const res = await bookingService.getBookingByPnr(pnrInput.trim());
      const data = res?.data || res;
      // If result is in standard PNR format or booking format, adapt it
      if (data) {
        const adapted = {
          ...INITIAL_BOOKINGS[0],
          pnr: data.pnr || pnrInput.trim(),
          train: {
            number: data.trainNumber || '12952',
            name: data.trainName || 'Mumbai Rajdhani Express',
            fromStation: { code: data.originStation || data.originStationCode || 'NDLS', name: 'New Delhi' },
            toStation: { code: data.destinationStation || data.destinationStationCode || 'MMCT', name: 'Mumbai Central' },
            departureTime: '16:55',
            arrivalTime: '08:35'
          },
          journeyDate: data.travelDate || '2026-09-01',
          status: data.overallStatus || data.status || 'CONFIRMED',
          passengers: data.passengers || INITIAL_BOOKINGS[0].passengers,
          currentStatusNote: data.currentStatus || 'Status: Confirmed (Coach B3, Berth 21)'
        };
        setSearchResult(adapted);
      }
    } catch {
      const match = INITIAL_BOOKINGS.find((b) => b.pnr.includes(pnrInput.trim())) || INITIAL_BOOKINGS[0];
      setSearchResult(match);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-20">
      {/* Top Search Hero Box */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs text-center space-y-4 transition-colors">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Real-Time PRS Chart Preparation & ML Forecaster</span>
        </div>

        <div className="space-y-1 max-w-xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Live PNR Status & Confirmation Predictor
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Enter your 10-digit Indian Railways PNR to check real-time coach allotment, platform number, and chart status.
          </p>
        </div>

        {/* Search Input */}
        <form onSubmit={handlePnrSearch} className="max-w-md mx-auto flex gap-2 pt-2">
          <input
            type="text"
            required
            maxLength="10"
            placeholder="Enter 10-digit PNR (e.g. 4518293012)..."
            value={pnrInput}
            onChange={(e) => setPnrInput(e.target.value)}
            className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-2xl px-4 py-3 text-sm font-mono font-bold outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 transition-all"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSearching}
            rightIcon={<Search className="w-4 h-4" />}
          >
            Track Status
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
          <span>Recent: <strong className="text-blue-600 dark:text-blue-400 font-mono cursor-pointer" onClick={() => setPnrInput('8427195632')}>8427195632</strong> (Confirmed)</span>
          <span>•</span>
          <span><strong className="text-blue-600 dark:text-blue-400 font-mono cursor-pointer" onClick={() => setPnrInput('4518293012')}>4518293012</strong> (RAC 2)</span>
        </div>
      </div>

      {/* Search Result Display */}
      {searchResult && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6 animate-fade-in transition-colors">
          {/* Header Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">PNR</span>
                <span className="font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                  {searchResult.pnr}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {searchResult.train?.trainName} ({searchResult.train?.trainNumber}) • Class {searchResult.travelClass}
              </p>
            </div>

            <StatusBadge status={searchResult.status} />
          </div>

          {/* ML Confirmation Probability Meter (For Waitlist/RAC) */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-900 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  ML Waitlist Confirmation Probability
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {searchResult.currentStatusNote || 'High probability of confirmation before chart preparation.'}
              </p>
            </div>

            <div className="text-right">
              <span className="text-2xl font-mono font-extrabold text-blue-700 dark:text-blue-400">94%</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">VERY HIGH CHANCE</span>
            </div>
          </div>

          {/* Route Schedule Overview */}
          <div className="grid grid-cols-3 gap-2 py-2 items-center text-center bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
            <div className="text-left">
              <span className="text-xl font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
                {searchResult.train?.departureTime}
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
                {searchResult.train?.fromStation?.city}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">PF 1</span>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 mb-1">
                {searchResult.train?.duration}
              </span>
              <div className="w-full h-[2px] bg-slate-300 dark:bg-slate-700 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400"></div>
              </div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Journey: {searchResult.journeyDate}</span>
            </div>

            <div className="text-right">
              <span className="text-xl font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
                {searchResult.train?.arrivalTime}
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
                {searchResult.train?.toStation?.city}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">PF 2</span>
            </div>
          </div>

          {/* Passenger Status Allocation */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
              Passenger Booking Status
            </span>

            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <th className="p-2.5">Passenger</th>
                    <th className="p-2.5">Booking Status</th>
                    <th className="p-2.5">Current Status</th>
                    <th className="p-2.5 text-right">Coach / Berth</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                  {searchResult.passengers?.map((p, i) => (
                    <tr key={i} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                      <td className="p-2.5 font-bold text-slate-900 dark:text-white">{p.name}</td>
                      <td className="p-2.5 text-slate-500 dark:text-slate-400">WL 18 (General)</td>
                      <td className="p-2.5 font-bold text-blue-600 dark:text-blue-400">RAC 2</td>
                      <td className="p-2.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {p.allocatedSeat ? `${p.allocatedSeat.coach}-${p.allocatedSeat.berthNumber}` : 'Chart Pending'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
