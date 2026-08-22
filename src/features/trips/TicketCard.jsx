import React from 'react';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { 
  QrCode, 
  Download, 
  Share2, 
  RotateCcw, 
  Clock, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const TicketCard = ({
  booking,
  onOpenCancelModal,
  onOpenRefundTracker,
  showActions = true
}) => {
  if (!booking) return null;

  const isCancelled = booking.status === 'CANCELLED';
  const isConfirmed = booking.status === 'CONFIRMED';
  const isRAC = booking.status === 'RAC';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200">
      {/* Top Header Ticket Band */}
      <div className="bg-slate-900 dark:bg-slate-950 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center font-bold text-white shadow-xs">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-blue-300">PNR</span>
              <span className="font-mono text-base font-extrabold tracking-wider text-white">
                {booking.pnr}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              Booked on {new Date(booking.bookingTimestamp || Date.now()).toLocaleDateString('en-GB')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={booking.status} />
          <span className="text-xs font-mono font-bold bg-white/10 px-2.5 py-1 rounded-lg">
            Class {booking.travelClass}
          </span>
        </div>
      </div>

      {/* Ticket Body Details */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* Train & Route Details */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
              {booking.train?.trainNumber}
            </span>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {booking.train?.trainName}
            </h4>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="font-bold">Journey Date: {booking.journeyDate}</span>
          </div>
        </div>

        {/* Route Times Grid */}
        <div className="grid grid-cols-12 gap-2 items-center bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
          <div className="col-span-4">
            <span className="text-xl font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
              {booking.train?.departureTime}
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
              {booking.train?.fromStation?.city} ({booking.train?.fromStation?.code})
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">
              Platform {booking.train?.stops?.[0]?.platform || '1'}
            </span>
          </div>

          <div className="col-span-4 flex flex-col items-center justify-center">
            <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 mb-1">
              {booking.train?.duration}
            </span>
            <div className="w-full h-[2px] bg-slate-300 dark:bg-slate-700 relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400"></div>
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Direct</span>
          </div>

          <div className="col-span-4 text-right">
            <span className="text-xl font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
              {booking.train?.arrivalTime}
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
              {booking.train?.toStation?.city} ({booking.train?.toStation?.code})
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">
              Platform {booking.train?.stops?.[booking.train?.stops?.length - 1]?.platform || '2'}
            </span>
          </div>
        </div>

        {/* Passenger Berths Table */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
            Passenger & Berth Allocation
          </span>

          <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                  <th className="p-2.5">Passenger Name</th>
                  <th className="p-2.5">Age / Gender</th>
                  <th className="p-2.5">Coach & Berth</th>
                  <th className="p-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                {booking.passengers?.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                    <td className="p-2.5 font-bold text-slate-900 dark:text-white">{p.name}</td>
                    <td className="p-2.5 text-slate-500 dark:text-slate-400">{p.age} yrs • {p.gender}</td>
                    <td className="p-2.5 font-mono font-bold text-blue-700 dark:text-blue-400">
                      {p.allocatedSeat ? `${p.allocatedSeat.coach}-${p.allocatedSeat.seatNumber || p.allocatedSeat.berthNumber} (${p.allocatedSeat.berthType})` : 'Auto Assigned'}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {isCancelled ? 'CANCELLED' : 'CNF'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Total Fare & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs text-slate-400 dark:text-slate-500 block">Total Amount Paid:</span>
            <span className="text-base font-mono font-extrabold text-slate-900 dark:text-white">
              ₹{booking.fareBreakdown?.totalFare || 1850}
            </span>
          </div>

          {showActions && (
            <div className="flex items-center gap-2">
              {!isCancelled ? (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => alert(`Downloading official IRS e-Ticket for PNR: ${booking.pnr}`)}
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                  >
                    Download PDF
                  </Button>

                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onOpenCancelModal(booking)}
                    leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  >
                    Cancel Ticket
                  </Button>
                </>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onOpenRefundTracker(booking)}
                  leftIcon={<ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                >
                  Track Refund Status
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
