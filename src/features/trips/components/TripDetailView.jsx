import React from 'react';
import { 
  ArrowLeft, 
  Ticket, 
  Calendar, 
  ShieldCheck, 
  Share2, 
  Download, 
  Printer, 
  Clock, 
  MapPin, 
  Train, 
  Utensils, 
  Zap, 
  RotateCcw, 
  CheckCircle2, 
  FileText 
} from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';
import { TicketCard } from '../TicketCard.jsx';

export const TripDetailView = ({
  booking,
  onBack,
  onOpenCancelModal,
  onOpenRefundTracker
}) => {
  if (!booking) return null;

  const isCancelled = booking.status === 'CANCELLED';

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `RailConnect Ticket - PNR: ${booking.pnr}`,
        text: `Train booking for ${booking.train?.trainName} (${booking.train?.trainNumber}) on ${booking.journeyDate}. PNR: ${booking.pnr}`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(`PNR: ${booking.pnr} | Train: ${booking.train?.trainName} (${booking.train?.trainNumber}) | Date: ${booking.journeyDate}`);
      alert(`Ticket details copied to clipboard for PNR: ${booking.pnr}`);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Breadcrumb / Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Trips</span>
          </button>

          <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>

          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-slate-400 dark:text-slate-500">PNR Reference:</span>
            <span className="font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900">
              {booking.pnr}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleShare}
            leftIcon={<Share2 className="w-3.5 h-3.5" />}
          >
            Share Ticket
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.print()}
            leftIcon={<Printer className="w-3.5 h-3.5" />}
          >
            Print
          </Button>
        </div>
      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Full Boarding Pass Card + Route Schedule (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Boarding Pass Card */}
          <TicketCard
            booking={booking}
            onOpenCancelModal={onOpenCancelModal}
            onOpenRefundTracker={onOpenRefundTracker}
            showActions={false}
          />

          {/* Journey Halts Timeline */}
          {booking.train?.stops && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Route Halts & Intermediate Stations ({booking.train.stops.length} Stops)
              </h4>

              <div className="space-y-3 relative before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                {booking.train.stops.map((stop, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs pl-8 relative">
                    <div className="absolute left-2.5 top-1.5 w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-400 ring-4 ring-white dark:ring-slate-900"></div>
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{stop.stationName} ({stop.stationCode})</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Platform {stop.platform || '1'} • {stop.distanceKm || idx * 120} km</span>
                    </div>
                    <div className="text-right font-mono">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{stop.arrivalTime || stop.departureTime}</span>
                      {stop.haltMinutes > 0 && (
                        <span className="text-[10px] text-blue-600 dark:text-blue-400 block">{stop.haltMinutes}m halt</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Itemized Fare Receipt Breakdown */}
          {booking.fareBreakdown && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3 text-xs transition-colors">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Itemized Fare & Tax Receipt
              </h4>

              <div className="space-y-2 pt-2 divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-400">
                <div className="flex justify-between pt-1">
                  <span>Base Rail Fare:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">₹{booking.fareBreakdown.baseFare}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span>Reservation & Superfast Charges:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">₹{(booking.fareBreakdown.reservationFee || 40) + (booking.fareBreakdown.superfastCharge || 45)}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span>GST (Goods & Services Tax):</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">₹{booking.fareBreakdown.gst}</span>
                </div>
                {booking.fareBreakdown.discount > 0 && (
                  <div className="flex justify-between pt-2 text-emerald-600 dark:text-emerald-400 font-bold">
                    <span>Discount Applied:</span>
                    <span className="font-mono">-₹{booking.fareBreakdown.discount}</span>
                  </div>
                )}
                <div className="flex justify-between pt-3 text-sm font-extrabold text-slate-900 dark:text-white border-t-2 border-slate-200 dark:border-slate-800">
                  <span>Total Amount Paid:</span>
                  <span className="font-mono text-base text-blue-600 dark:text-blue-400">₹{booking.fareBreakdown.totalFare}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Quick Actions & Utilities (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Quick Action Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3 transition-colors">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Travel Utilities
            </h4>

            <div className="space-y-2">
              <Button
                variant="primary"
                size="md"
                className="w-full justify-center shadow-xs font-bold"
                onClick={() => alert(`Downloading official IRS e-Ticket for PNR: ${booking.pnr}`)}
                leftIcon={<Download className="w-4 h-4" />}
              >
                Download Official PDF
              </Button>

              {!isCancelled ? (
                <Button
                  variant="danger"
                  size="md"
                  className="w-full justify-center"
                  onClick={() => onOpenCancelModal(booking)}
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                >
                  Cancel Ticket & Refund
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full justify-center"
                  onClick={() => onOpenRefundTracker(booking)}
                  leftIcon={<ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                >
                  Track Refund Progress
                </Button>
              )}
            </div>
          </div>

          {/* Live Train Status & Punctuality */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3 text-xs transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-white">Live PRS Telemetry</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Connected
              </span>
            </div>

            <div className="space-y-2 text-slate-600 dark:text-slate-400">
              <div className="flex items-center justify-between">
                <span>Chart Status:</span>
                <span className="font-semibold text-slate-900 dark:text-white">Chart Prepared</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Punctuality Rating:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" /> {booking.train?.onTimeRating || 95}% On-Time
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Pantry Catering:</span>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <Utensils className="w-3 h-3 text-amber-500" /> Available on Board
                </span>
              </div>
            </div>
          </div>

          {/* Guaranteed Refund Banner */}
          <div className="bg-gradient-to-tr from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-900 rounded-3xl p-5 text-xs space-y-2 text-emerald-950 dark:text-emerald-200">
            <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Zero-Deduction Protection</span>
            </div>
            <p className="text-[11px] text-emerald-800/90 dark:text-emerald-300/80 leading-relaxed">
              This booking is protected by RailConnect Instant Settlement. 100% refund is processed within 15 minutes of cancellation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
