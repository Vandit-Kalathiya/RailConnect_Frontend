import { ArrowUpRight, CalendarDays, Users } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/Badge.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { cn } from '../../../utils/cn.js';
import { normalizeBooking, displayFare } from '../bookingViewModel.js';

export function TripSummaryCard({ booking: source, onSelectBooking, compact = false }) {
  if (!source) return null;
  const booking = normalizeBooking(source);
  return <article className={cn('rc-card p-5 sm:p-6', compact && 'lg:grid lg:grid-cols-[1fr_1fr_auto] lg:items-center lg:gap-6')}>
    <div className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-slate-500 tabular-nums">PNR {booking.pnr || 'Not issued'}</span><StatusBadge status={booking.status} /></div><div><p className="text-xs text-slate-500 mb-1">{booking.train.trainNumber || 'Train'}</p><h2 className="font-semibold text-lg text-balance">{booking.train.trainName || 'Train details unavailable'}</h2></div></div>
    <div className={cn('space-y-3', compact ? 'mt-4 lg:mt-0' : 'my-5')}><p className="font-medium text-sm">{booking.train.fromStation?.city || booking.train.fromStation?.code || 'Departure unavailable'} <span aria-label="to" className="text-teal-700 dark:text-teal-300 mx-1">→</span> {booking.train.toStation?.city || booking.train.toStation?.code || 'Destination unavailable'}</p><div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500"><span className="inline-flex items-center gap-2"><CalendarDays size={16} />{booking.journeyDate || 'Date unavailable'}</span><span>{booking.travelClass}</span><span className="inline-flex items-center gap-2"><Users size={16} />{booking.passengers.length} {booking.passengers.length === 1 ? 'passenger' : 'passengers'}</span></div></div>
    <div className={cn('flex items-center justify-between gap-4', compact ? 'mt-5 lg:mt-0 lg:flex-col lg:items-end' : 'border-t border-slate-200 dark:border-slate-800 pt-4')}><div><p className="text-xs text-slate-500">Booking total</p><p className="font-semibold tabular-nums">{displayFare(booking.fareBreakdown.totalFare)}</p></div><Button variant="secondary" onClick={() => onSelectBooking(booking)} aria-label={`View booking ${booking.pnr || booking.train.trainName || ''}`} rightIcon={<ArrowUpRight size={16} />}>View booking</Button></div>
  </article>;
}
