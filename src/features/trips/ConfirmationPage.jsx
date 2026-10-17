import { Link } from 'react-router-dom';
import { CheckCircle2, CircleHelp } from 'lucide-react';
import { useBooking } from '../../context/useBooking.js';
import { TicketCard } from './TicketCard.jsx';
import { normalizeBooking } from './bookingViewModel.js';
import { Button } from '../../components/ui/Button.jsx';

export function ConfirmationPage() {
  const { lastConfirmedBooking } = useBooking();
  if (!lastConfirmedBooking) return <div className="rc-page-shell max-w-3xl py-16 text-center space-y-4"><CircleHelp className="mx-auto text-teal-700" size={36} /><h1 className="text-2xl font-semibold">Find your booking in My trips</h1><p className="text-slate-500">This page does not have booking details. Check your trips before making another payment.</p><Link className="inline-block underline text-teal-800 dark:text-teal-300" to="/trips">Open My trips</Link></div>;
  const booking = normalizeBooking(lastConfirmedBooking);
  const confirmed = ['CONFIRMED', 'CNF'].includes(booking.status);
  return <div className="rc-page-shell max-w-4xl py-10 space-y-6"><header className="text-center space-y-3"><CheckCircle2 className="mx-auto text-teal-700 dark:text-teal-300" size={40} /><p className="rc-eyebrow">YOUR JOURNEY</p><h1 className="text-3xl font-semibold text-balance">{confirmed ? 'Your booking is confirmed.' : 'Your booking details.'}</h1><p className="text-sm text-slate-500">Review your passenger details and the status shown below. Keep your PNR handy for travel.</p></header><TicketCard booking={booking} showActions={false} /><div className="flex flex-wrap gap-4 justify-center print:hidden"><Button onClick={() => window.print()}>Print booking details</Button><Link className="inline-flex items-center px-4 min-h-11 underline text-teal-800 dark:text-teal-300" to="/trips">Manage in My trips</Link><Link className="inline-flex items-center px-4 min-h-11 underline text-teal-800 dark:text-teal-300" to="/">Plan another journey</Link></div></div>;
}
