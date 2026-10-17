import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Share2, Printer } from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';
import { TicketCard } from '../TicketCard.jsx';
import { normalizeBooking, displayFare } from '../bookingViewModel.js';

export function TripDetailView({ booking: source, onBack, onOpenCancelModal, onOpenRefundTracker }) {
  const [shareMessage, setShareMessage] = useState('');
  if (!source) return null;
  const booking = normalizeBooking(source);
  async function share() {
    const text = `RailConnect booking ${booking.pnr}: ${booking.train.trainName || booking.train.trainNumber}, ${booking.journeyDate}.`;
    try {
      if (navigator.share) await navigator.share({ title: 'RailConnect booking', text });
      else { await navigator.clipboard.writeText(text); setShareMessage('Booking details copied.'); }
    } catch (error) { if (error.name !== 'AbortError') setShareMessage('Could not share. You can select and copy the booking details below.'); }
  }
  const fareItems = [['Base fare', 'baseFare'], ['Reservation fee', 'reservationFee'], ['Superfast charge', 'superfastCharge'], ['Tax', 'gst'], ['Discount', 'discount']].filter(([, key]) => booking.fareBreakdown[key] != null);
  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4 print:hidden"><Button variant="ghost" onClick={onBack} leftIcon={<ArrowLeft size={18} />}>All trips</Button><div className="flex gap-2"><Button variant="secondary" onClick={share} leftIcon={<Share2 size={16} />}>Share</Button><Button variant="secondary" onClick={() => window.print()} leftIcon={<Printer size={16} />}>Print</Button></div></header>
    {shareMessage && <p role="status" className="text-sm">{shareMessage}</p>}
    <div className="grid lg:grid-cols-[minmax(0,1fr)_18rem] gap-6 items-start"><div className="min-w-0 space-y-6"><TicketCard booking={booking} showActions={false} />{fareItems.length > 0 && <section className="rc-card p-6"><h2 className="font-semibold mb-4">Fare breakdown</h2><dl className="space-y-3 text-sm">{fareItems.map(([label,key]) => <div key={key} className="flex justify-between gap-3"><dt className="text-slate-500">{label}</dt><dd className="tabular-nums">{displayFare(booking.fareBreakdown[key])}</dd></div>)}</dl></section>}</div>
      <aside className="rc-card p-6 space-y-4 print:hidden"><h2 className="font-semibold">Manage your journey</h2><p className="text-sm text-slate-500">Review the full booking before making changes.</p>{booking.status === 'CANCELLED' ? <Button className="w-full" variant="secondary" onClick={() => onOpenRefundTracker(booking)}>Track refund</Button> : <Button className="w-full" variant="outline" onClick={() => onOpenCancelModal(booking)}>Cancel booking</Button>}<Link className="block text-sm text-teal-800 dark:text-teal-300 underline underline-offset-4" to={`/pnr-status?pnr=${encodeURIComponent(booking.pnr || '')}`}>Refresh PNR status</Link><Link className="block text-sm text-teal-800 dark:text-teal-300 underline underline-offset-4" to="/help">Booking and refund help</Link></aside>
    </div>
  </div>;
}
