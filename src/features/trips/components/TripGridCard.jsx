import React from 'react';
import { StatusBadge } from '../../../components/ui/Badge.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { 
  Calendar, 
  Clock, 
  Users, 
  ArrowRight, 
  QrCode, 
  Copy, 
  ChevronRight, 
  ShieldCheck 
} from 'lucide-react';

export const TripGridCard = ({
  booking,
  onSelectBooking,
  onOpenCancelModal,
  onOpenRefundTracker
}) => {
  if (!booking) return null;

  const isCancelled = booking.status === 'CANCELLED';
  const isConfirmed = booking.status === 'CONFIRMED';
  const isRAC = booking.status === 'RAC';

  return (
    <div 
      onClick={() => onSelectBooking(booking)}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 rounded-3xl p-4 sm:p-5 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between space-y-4 group cursor-pointer"
    >
      {/* Top Bar: PNR & Status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            PNR:
          </span>
          <span className="font-mono text-xs font-extrabold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200/70 dark:border-blue-900 px-2 py-0.5 rounded-lg">
            {booking.pnr}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <StatusBadge status={booking.status} />
          <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md">
            {booking.travelClass}
          </span>
        </div>
      </div>

      {/* Train Info */}
      <div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
            {booking.train?.trainNumber}
          </span>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {booking.train?.trainName}
          </h4>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">Journey: {booking.journeyDate}</span>
          <span>•</span>
          <span className="text-slate-400 dark:text-slate-500">{booking.quota} Quota</span>
        </div>
      </div>

      {/* Timings & Route Card */}
      <div className="grid grid-cols-12 gap-1 items-center bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 border border-slate-100 dark:border-slate-800">
        <div className="col-span-4">
          <span className="text-base font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
            {booking.train?.departureTime}
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
            {booking.train?.fromStation?.city}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
            {booking.train?.fromStation?.code}
          </span>
        </div>

        <div className="col-span-4 flex flex-col items-center justify-center">
          <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400 mb-0.5">
            {booking.train?.duration}
          </span>
          <div className="w-full h-[2px] bg-slate-200 dark:bg-slate-700 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400"></div>
          </div>
          <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5">Direct</span>
        </div>

        <div className="col-span-4 text-right">
          <span className="text-base font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
            {booking.train?.arrivalTime}
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
            {booking.train?.toStation?.city}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
            {booking.train?.toStation?.code}
          </span>
        </div>
      </div>

      {/* Passenger & Fare Details */}
      <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            <Users className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
            <span className="truncate font-medium">
              {booking.passengers?.length || 1} Passenger{booking.passengers?.length > 1 ? 's' : ''}:{' '}
              <strong className="text-slate-800 dark:text-slate-200">{booking.passengers?.[0]?.name || 'Passenger'}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Total Fare</span>
            <span className="text-sm font-mono font-extrabold text-slate-900 dark:text-white">
              ₹{booking.fareBreakdown?.totalFare || 1450}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectBooking(booking);
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/70 group-hover:bg-blue-600 text-blue-700 dark:text-blue-300 group-hover:text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
          >
            <span>View Ticket</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
