import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useBooking } from '../../context/BookingContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { TicketCard } from './TicketCard.jsx';
import { CoachAllocationHeatmap } from './components/CoachAllocationHeatmap.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { 
  CheckCircle2, 
  Sparkles, 
  Download, 
  Share2, 
  Home, 
  Ticket, 
  Calendar, 
  MessageSquare, 
  ShieldCheck, 
  Bot,
  Radio
} from 'lucide-react';

export const ConfirmationPage = () => {
  const { lastConfirmedBooking, resetBookingFlow } = useBooking();
  const { navigateTo } = useUI();

  useEffect(() => {
    // Fire festive confetti animation on booking confirmation
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }
  }, []);

  const handleReturnHome = () => {
    resetBookingFlow();
    navigateTo('HOME');
  };

  const handleViewAllTrips = () => {
    resetBookingFlow();
    navigateTo('MY_TRIPS');
  };

  const handleOpenAICopilot = () => {
    resetBookingFlow();
    navigateTo('AI_COPILOT');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
      {/* Success Celebration Header */}
      <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/80 rounded-3xl p-6 sm:p-8 shadow-xs text-center space-y-3 transition-colors">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 uppercase tracking-wider inline-block">
            Booking Confirmed by Indian Railways PRS
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Your Journey is Confirmed!
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            Official Indian Railways PNR issued and berths assigned by the Intelligent Allocation Engine.
          </p>
        </div>

        {/* Quick Share / Download bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <Button
            variant="primary"
            size="sm"
            onClick={() => alert(`Official IRS e-Ticket PDF saved for PNR ${lastConfirmedBooking?.pnr}`)}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Download Official E-Ticket PDF
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => alert('Booking link & PNR copied to clipboard!')}
            leftIcon={<Share2 className="w-3.5 h-3.5" />}
          >
            Share Ticket
          </Button>
        </div>
      </div>

      {/* Confirmed Ticket Card */}
      <TicketCard
        booking={lastConfirmedBooking}
        onOpenCancelModal={() => {}}
        onOpenRefundTracker={() => {}}
        showActions={false}
      />

      {/* Interactive Coach Layout & Heatmap (Post-Payment Allocation Visualization) */}
      <CoachAllocationHeatmap booking={lastConfirmedBooking} />

      {/* Travel Assistant Next Step Helper */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-900 rounded-3xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center font-bold shrink-0">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">Need platform maps, cabs or meal advice?</h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">Open your dedicated AI Travel Copilot workspace with persistent session history.</p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleOpenAICopilot}
          className="border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-bold"
          leftIcon={<Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
        >
          Open AI Copilot
        </Button>
      </div>

      {/* Navigation Return Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="ghost"
          size="md"
          onClick={handleReturnHome}
          leftIcon={<Home className="w-4 h-4" />}
        >
          Return to Home
        </Button>

        <Button
          variant="secondary"
          size="md"
          onClick={handleViewAllTrips}
          rightIcon={<Ticket className="w-4 h-4" />}
        >
          View in My Trips
        </Button>
      </div>
    </div>
  );
};

export default ConfirmationPage;
