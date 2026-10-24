import { useCallback, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Ticket,
  Copy,
  Check,
  RefreshCw,
  Train,
  Calendar,
  Users,
  AlertTriangle,
  ArrowRight,
  BellRing
} from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState, Skeleton, SkeletonTable } from '../../components/ui/SkeletonLoader.jsx';
import { PageTransition, Stagger, StaggerItem, AnimatedNumber } from '../../components/ui/Motion.jsx';
import { bookingService } from '../../services/api/bookingService.js';
import { useAsyncResource } from '../../hooks/useAsyncResource.js';
import { normalizeBooking, displaySeat } from './bookingViewModel.js';

export function PNRStatusTracker() {
  const [params, setParams] = useSearchParams();
  const pnr = (params.get('pnr') || '').trim();
  const [input, setInput] = useState(pnr);
  const [validation, setValidation] = useState('');
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const cleanPnr = pnr.replace(/[\s-]/g, '');
    const response = await bookingService.getBookingByPnr(cleanPnr);
    return normalizeBooking(response?.data || response);
  }, [pnr]);

  const { data: booking, loading, error, refresh } = useAsyncResource(load, {
    enabled: /^\d{10}$/.test(pnr.replace(/[\s-]/g, ''))
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = input.trim().replace(/[\s-]/g, '');
    if (!/^\d{10}$/.test(clean)) {
      setValidation('Please enter a valid 10-digit Indian Railways PNR number.');
      return;
    }
    setValidation('');
    if (clean === pnr) {
      refresh();
    } else {
      setParams({ pnr: clean });
    }
  };

  const handleCopyPnr = () => {
    if (booking?.pnr || pnr) {
      navigator.clipboard.writeText(booking?.pnr || pnr);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const hasValidBooking = booking && (booking.pnr || booking.id);
  const isConfirmed = booking?.status === 'CONFIRMED' || booking?.status === 'CNF';

  return (
    <PageTransition className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <header className="space-y-2 text-center sm:text-left">
        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Passenger Reservation System Telemetry
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">
          Check Live PNR Status &amp; Seat Allocation
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl">
          Enter your 10-digit Passenger Name Record (PNR) to inspect live seat assignments, coach numbers, and journey schedule.
        </p>
      </header>

      {/* PNR Search Input Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xs space-y-3">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Ticket className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={12}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (validation) setValidation('');
              }}
              placeholder="Enter 10-digit PNR (e.g. 8420193850)"
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white rounded-2xl pl-12 pr-4 py-3 text-sm font-mono font-bold tracking-wider outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            isLoading={loading}
            rightIcon={<Search className="w-4 h-4" />}
            className="h-11 sm:h-12 px-6 rounded-2xl font-bold shadow-xs shrink-0"
          >
            Check Status
          </Button>
        </form>

        {validation && (
          <p className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-1">
            {validation}
          </p>
        )}
      </div>

      {/* Main State Views */}
      {loading ? (
        <div role="status" aria-label="Fetching live PNR status" className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Skeleton rounded="rounded-md" className="h-3 w-10" />
                <Skeleton rounded="rounded-lg" className="h-7 w-40" />
                <Skeleton rounded="rounded-lg" className="h-7 w-7" />
              </div>
              <Skeleton rounded="rounded-full" className="h-6 w-24" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800/60">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton rounded="rounded-md" className="h-3 w-24" />
                  <Skeleton rounded="rounded-lg" className="h-4 w-3/4" />
                  <Skeleton rounded="rounded-md" className="h-3 w-1/2" />
                </div>
              ))}
            </div>
            <SkeletonTable rows={3} columns={5} />
          </div>
        </div>
      ) : error ? (
        <EmptyState
          icon={<AlertTriangle className="w-6 h-6 text-rose-500" />}
          title="Could Not Retrieve PNR Status"
          description="We could not retrieve booking records for this PNR. Verify the 10-digit number from your ticket and try again."
          actionText="Retry Lookup"
          onAction={refresh}
        />
      ) : hasValidBooking ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-6">
          {/* Card Top: PNR Identification & Status Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">PNR:</span>
              <span className="font-mono text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-wider">
                {booking.pnr || pnr}
              </span>
              <button
                type="button"
                onClick={handleCopyPnr}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                title="Copy PNR to Clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {booking.departureAlertSent && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                  <BellRing className="w-3 h-3 text-amber-500" />
                  Departure Alert Dispatched
                </span>
              )}
              <StatusBadge status={booking.status} />
            </div>
          </div>

          {/* Train Route & Timing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800/60">
            {/* Train Info */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Train Service</span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Train className="w-4 h-4 text-blue-500 shrink-0" />
                <span>{booking.train?.trainName || booking.trainName || 'Express Service'}</span>
              </h3>
              <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 block">
                Train #{booking.train?.trainNumber || booking.trainNumber || '20901'}
              </span>
            </div>

            {/* Route */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Origin → Destination</span>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <span>{booking.train?.fromStation?.code || booking.originStationCode || 'Source'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <span>{booking.train?.toStation?.code || booking.destinationStationCode || 'Destination'}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {booking.train?.fromStation?.city || booking.originStationCode} to {booking.train?.toStation?.city || booking.destinationStationCode}
              </p>
            </div>

            {/* Travel Date & Class */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date &amp; Class</span>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{booking.journeyDate || booking.travelDate || 'Today'}</span>
                <span>•</span>
                <span className="font-mono text-blue-600 dark:text-blue-400">{booking.travelClass || '3A'}</span>
              </div>
              {booking.totalFare && (
                <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 block">
                  Total Fare: <strong><AnimatedNumber value={booking.totalFare} prefix="₹" /></strong>
                </span>
              )}
            </div>
          </div>

          {/* Passenger Allocations Table */}
          {Array.isArray(booking.passengers) && booking.passengers.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-slate-400" />
                  <span>Passenger Allocation Roster ({booking.passengers.length})</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  Quota: {booking.quota || 'GENERAL'}
                </span>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <Stagger as="thead" stagger={0.03} className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2.5 px-3 sm:px-4">#</th>
                      <th className="py-2.5 px-3 sm:px-4">Passenger Name</th>
                      <th className="py-2.5 px-3 sm:px-4">Coach</th>
                      <th className="py-2.5 px-3 sm:px-4">Berth / Seat</th>
                      <th className="py-2.5 px-3 sm:px-4 text-right">Booking Status</th>
                  </Stagger>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {booking.passengers.map((p, idx) => {
                      const seatDisplay = p.allocatedSeat || displaySeat(p) || 'Allocated at Charting';
                      const coachDisplay = p.allocatedCoach || p.coachNumber || p.coach || 'Auto';
                      const pnrStatus = p.status || (isConfirmed ? 'CNF' : 'WL');

                      return (
                        <StaggerItem as="tr" key={p.id || idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-3 sm:px-4 font-mono font-bold text-slate-400">{idx + 1}</td>
                          <td className="py-3 px-3 sm:px-4">
                            <span className="font-bold text-slate-900 dark:text-white block">
                              {p.fullName || p.name || `Passenger ${idx + 1}`}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {p.age ? `${p.age} yrs` : ''} {p.gender ? `• ${p.gender}` : ''}
                            </span>
                          </td>
                          <td className="py-3 px-3 sm:px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                            {coachDisplay}
                          </td>
                          <td className="py-3 px-3 sm:px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                            {seatDisplay}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-right">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              pnrStatus === 'CNF' || pnrStatus === 'CONFIRMED'
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                            }`}>
                              {pnrStatus}
                            </span>
                          </td>
                        </StaggerItem>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh Status
            </Button>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.print()}
              >
                Print Ticket
              </Button>
              <Link to="/trips">
                <Button variant="secondary" size="sm">
                  View in My Trips
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-8 text-center space-y-3">
          <Ticket className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No PNR Selected
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Input the 10-digit number printed on your electronic reservation slip (ERS) to retrieve live PRS charting status.
          </p>
        </div>
      )}
    </PageTransition>
  );
}

export default PNRStatusTracker;
