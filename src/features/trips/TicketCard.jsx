import { StatusBadge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Stagger, StaggerItem, AnimatedNumber } from '../../components/ui/Motion.jsx';
import { normalizeBooking, displaySeat } from './bookingViewModel.js';

export function TicketCard({ booking: source, onOpenCancelModal, onOpenRefundTracker, showActions = true }) {
  if (!source) return null;
  const booking = normalizeBooking(source);
  const cancelled = booking.status === 'CANCELLED';
  return <section className="rc-card overflow-hidden" aria-label={`Booking ${booking.pnr || ''}`}>
    <header className="bg-teal-900 text-white p-6 flex flex-wrap justify-between gap-4"><div><p className="text-xs text-teal-100">Booking reference · PNR</p><h2 className="text-2xl font-semibold font-mono tracking-wider tabular-nums mt-1">{booking.pnr || 'Not issued'}</h2></div><StatusBadge status={booking.status} /></header>
    <div className="p-6 space-y-6">
      <div><p className="text-sm font-mono text-slate-500">{booking.train.trainNumber}</p><h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">{booking.train.trainName || 'Train details unavailable'}</h3><p className="mt-2 text-sm">{booking.journeyDate || 'Date unavailable'} · {booking.travelClass || 'Class unavailable'}{booking.quota ? ` · ${booking.quota}` : ''}</p></div>
      <div className="grid grid-cols-2 gap-6 border-y border-slate-200 dark:border-slate-800 py-5"><div><p className="text-xs text-slate-500 mb-2">Departure</p><p className="font-semibold">{booking.train.fromStation?.name || booking.train.fromStation?.city || booking.train.fromStation?.code || 'Not provided'}</p><p className="text-sm tabular-nums mt-1">{booking.train.departureTime || 'Time not provided'}</p></div><div className="text-right"><p className="text-xs text-slate-500 mb-2">Arrival</p><p className="font-semibold">{booking.train.toStation?.name || booking.train.toStation?.city || booking.train.toStation?.code || 'Not provided'}</p><p className="text-sm tabular-nums mt-1">{booking.train.arrivalTime || 'Time not provided'}</p></div></div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="text-left font-semibold mb-3">Passengers and allocation</caption><thead><Stagger as="tr" stagger={0.03} className="text-xs text-slate-500"><th scope="col" className="pb-3 pr-4">Passenger</th><th scope="col" className="pb-3 pr-4">Seat / berth</th><th scope="col" className="pb-3">Status</th></Stagger></thead><tbody>{booking.passengers.map((passenger, index) => <StaggerItem as="tr" key={passenger.id || index} className="border-t border-slate-200 dark:border-slate-800"><td className="py-3 pr-4">{passenger.name || `Passenger ${index + 1}`}</td><td className="py-3 pr-4 tabular-nums">{displaySeat(passenger)}</td><td className="py-3">{passenger.status || booking.status}</td></StaggerItem>)}</tbody></table>{!booking.passengers.length && <p className="text-sm text-slate-500">Passenger details were not provided.</p>}</div>
      <div className="flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-5"><span className="text-sm text-slate-500">Booking total</span><strong className="text-lg tabular-nums"><AnimatedNumber value={booking.fareBreakdown.totalFare} prefix="₹" /></strong></div>
      <p className="text-xs text-slate-500">Check your booking status and station departure information before travel. Platform details can change.</p>
      {showActions && <div className="flex flex-wrap gap-3 print:hidden">{cancelled ? onOpenRefundTracker && <Button variant="secondary" onClick={() => onOpenRefundTracker(booking)}>Track refund</Button> : onOpenCancelModal && <Button variant="outline" onClick={() => onOpenCancelModal(booking)}>Cancel booking</Button>}<Button variant="secondary" onClick={() => window.print()}>Print booking details</Button></div>}
    </div>
  </section>;
}
