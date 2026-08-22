import React from 'react';
import { StatusBadge } from '../../../components/ui/Badge.jsx';
import { 
  Calendar, 
  Train, 
  ArrowRight, 
  ChevronRight, 
  Clock, 
  Users 
} from 'lucide-react';

export const TripListRow = ({
  booking,
  onSelectBooking
}) => {
  if (!booking) return null;

  return (
    <div
      onClick={() => onSelectBooking(booking)}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 rounded-2xl p-4 sm:p-4.5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer group"
    >
      {/* Col 1: Train & PNR */}
      <div className="flex items-start gap-3 min-w-[240px]">
        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform mt-0.5">
          <Train className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-900 px-2 py-0.5 rounded">
              {booking.pnr}
            </span>
            <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
              {booking.train?.trainNumber}
            </span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {booking.train?.trainName}
          </h4>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {booking.journeyDate}
            </span>
            <span>•</span>
            <span className="text-slate-400 dark:text-slate-500">{booking.travelClass} Class</span>
          </div>
        </div>
      </div>

      {/* Col 2: Route & Timings */}
      <div className="flex items-center gap-3 sm:gap-6 bg-slate-50 dark:bg-slate-800/60 md:bg-transparent md:dark:bg-transparent rounded-xl p-2.5 md:p-0">
        <div>
          <span className="font-mono text-sm sm:text-base font-extrabold text-slate-900 dark:text-white block leading-tight">
            {booking.train?.departureTime}
          </span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
            {booking.train?.fromStation?.city}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
            {booking.train?.fromStation?.code}
          </span>
        </div>

        <div className="flex flex-col items-center justify-center min-w-[70px] sm:min-w-[90px]">
          <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400 mb-0.5 flex items-center gap-0.5">
            <Clock className="w-3 h-3" /> {booking.train?.duration}
          </span>
          <div className="w-full h-[2px] bg-slate-300 dark:bg-slate-700 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400"></div>
          </div>
          <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5">Direct</span>
        </div>

        <div className="text-right">
          <span className="font-mono text-sm sm:text-base font-extrabold text-slate-900 dark:text-white block leading-tight">
            {booking.train?.arrivalTime}
          </span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
            {booking.train?.toStation?.city}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
            {booking.train?.toStation?.code}
          </span>
        </div>
      </div>

      {/* Col 3: Status, Fare & Action CTA */}
      <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
        <div className="flex flex-col items-start md:items-end">
          <div className="flex items-center gap-1.5">
            <StatusBadge status={booking.status} />
          </div>
          <span className="font-mono text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-1">
            ₹{booking.fareBreakdown?.totalFare || 1450}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectBooking(booking);
          }}
          className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-blue-600 text-slate-700 dark:text-slate-300 group-hover:text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
        >
          <span>View Ticket</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
