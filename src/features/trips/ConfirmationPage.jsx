import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CircleHelp, Printer, ArrowRight, Compass } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBooking } from '../../context/useBooking.js';
import { TicketCard } from './TicketCard.jsx';
import { normalizeBooking } from './bookingViewModel.js';
import { Button } from '../../components/ui/Button.jsx';
import { PageTransition, Reveal, motion } from '../../components/ui/Motion.jsx';
import { successPop } from '../../lib/motion.js';

export function ConfirmationPage() {
  const { lastConfirmedBooking } = useBooking();

  const booking = normalizeBooking(lastConfirmedBooking);
  const confirmed = ['CONFIRMED', 'CNF'].includes(booking?.status);

  useEffect(() => {
    if (confirmed) {
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.55 }
        });
      } catch {
        // Canvas not supported or SSR
      }
    }
  }, [confirmed]);

  if (!lastConfirmedBooking) {
    return (
      <PageTransition className="rc-page-shell max-w-3xl py-16 text-center space-y-4">
        <CircleHelp className="mx-auto text-teal-700 dark:text-teal-400" size={36} />
        <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Find your booking in My Trips</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This session does not have cached booking details. Check your confirmed trips before initiating another reservation.
        </p>
        <Link
          className="inline-flex items-center gap-1.5 font-bold text-teal-700 dark:text-teal-300 hover:underline text-sm"
          to="/trips"
        >
          <span>Open My Trips</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="rc-page-shell max-w-4xl py-10 space-y-6">
      <header className="text-center space-y-2">
        <motion.div
          variants={successPop}
          initial="hidden"
          animate="visible"
          className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-50 dark:ring-emerald-950/40"
        >
          <CheckCircle2 size={36} />
        </motion.div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          {confirmed ? 'Reservation Complete' : 'Booking Details'}
        </span>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">
          {confirmed ? 'Your Journey is Confirmed!' : 'Booking Summary'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Keep your PNR number handy for Indian Railways ticket verification during travel.
        </p>
      </header>

      <Reveal effect="scale"><TicketCard booking={booking} showActions={false} /></Reveal>

      <div className="flex flex-wrap gap-3 justify-center print:hidden pt-2">
        <Button
          variant="primary"
          onClick={() => window.print()}
          leftIcon={<Printer className="w-4 h-4" />}
        >
          Print E-Ticket
        </Button>
        <Link to="/trips">
          <Button variant="secondary">
            Manage in My Trips
          </Button>
        </Link>
        <Link to="/">
          <Button variant="outline" leftIcon={<Compass className="w-4 h-4" />}>
            Plan Another Trip
          </Button>
        </Link>
      </div>
    </PageTransition>
  );
}

export default ConfirmationPage;
