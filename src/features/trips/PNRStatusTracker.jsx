import { normalizeBooking, displaySeat } from './bookingViewModel.js';
import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Ticket } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState, SkeletonLoader } from '../../components/ui/SkeletonLoader.jsx';
import { bookingService } from '../../services/api/bookingService.js';
import { useAsyncResource } from '../../hooks/useAsyncResource.js';

export function PNRStatusTracker() {
  const [params, setParams] = useSearchParams();
  const pnr = params.get('pnr') || '';
  const [input, setInput] = useState(pnr);
  const [validation, setValidation] = useState('');
  const load = useCallback(async () => {
    const response = await bookingService.getBookingByPnr(pnr);
    return normalizeBooking(response?.data || response);
  }, [pnr]);
  const { data: booking, loading, error, refresh } = useAsyncResource(load, { enabled: /^\d{10}$/.test(pnr) });
  function submit(event) {
    event.preventDefault();
    const value = input.trim();
    if (!/^\d{10}$/.test(value)) { setValidation('Enter the 10 digits shown on your ticket.'); return; }
    setValidation('');
    if (value === pnr) refresh();
    else setParams({ pnr: value });
  }
  return <div className="rc-page-shell max-w-4xl py-10 space-y-8">
    <header><p className="rc-eyebrow mb-3">YOUR JOURNEY, AT A GLANCE</p><h1 className="text-3xl font-semibold text-balance">Check your PNR status</h1><p className="text-slate-500 dark:text-slate-400 mt-3 text-pretty">Enter the 10-digit number on your ticket to retrieve your booking details.</p></header>
    <form onSubmit={submit} className="rc-card p-6 flex flex-col sm:flex-row items-start sm:items-end gap-4"><Input label="PNR number" inputMode="numeric" autoComplete="off" maxLength={10} value={input} onChange={event => setInput(event.target.value)} placeholder="10-digit PNR" error={validation} required /><Button type="submit" className="shrink-0 w-full sm:w-auto" isLoading={loading} rightIcon={<Search size={18} />}>Check status</Button></form>
    {loading ? <div role="status" aria-label="Loading booking status"><SkeletonLoader count={1} /></div> : error ? <EmptyState icon={<Ticket size={24} />} title="We could not retrieve this booking" description="Check the PNR and try again. A lookup failure does not change your booking status." actionText="Try again" onAction={refresh} /> : booking?.pnr || booking?.id ? <section className="rc-card p-6 space-y-6" aria-label="Booking details">
      <div className="flex flex-wrap justify-between gap-4"><div><p className="text-xs text-slate-500">PNR</p><h2 className="text-xl font-semibold tabular-nums">{booking.pnr || pnr}</h2></div><StatusBadge status={booking.status} /></div>
      <div className="border-y border-slate-200 dark:border-slate-800 py-5"><h3 className="font-semibold">{booking.train?.trainName || 'Journey details'}</h3><p className="text-sm text-slate-500 mt-2">{booking.train?.fromStation?.name || booking.train?.fromStation?.city || 'Departure not provided'} → {booking.train?.toStation?.name || booking.train?.toStation?.city || 'Destination not provided'}</p><p className="text-sm mt-2 tabular-nums">{booking.journeyDate || 'Date not provided'} · {booking.travelClass || 'Class not provided'}</p></div>
      {booking.currentStatusNote && <p className="text-sm text-slate-600 dark:text-slate-300">{booking.currentStatusNote}</p>}
      {booking.passengers?.length > 0 && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Passenger allocation</caption><thead><tr className="text-slate-500"><th scope="col" className="py-3">Passenger</th><th scope="col">Coach</th><th scope="col">Seat / berth</th></tr></thead><tbody>{booking.passengers.map((passenger, index) => <tr key={passenger.id || index} className="border-t border-slate-100 dark:border-slate-800"><td className="py-3">{passenger.fullName || passenger.name || `Passenger ${index + 1}`}</td><td>{passenger.coachNumber || passenger.coach || 'Not allocated'}</td><td className="tabular-nums">{displaySeat(passenger)}</td></tr>)}</tbody></table></div>}
      <Button variant="secondary" onClick={refresh}>Refresh status</Button>
    </section> : <p className="text-sm text-slate-500">{pnr ? 'No booking details available for this PNR. Check the number on your ticket.' : 'Your booking details will appear here.'}</p>}
  </div>;
}
