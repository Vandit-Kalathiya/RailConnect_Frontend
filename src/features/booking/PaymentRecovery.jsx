import React from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { BOOKING_STEPS } from '../../constants/index.js';
import { AlertTriangle, RotateCcw, ArrowLeft, ShieldAlert } from 'lucide-react';

export const PaymentRecovery = ({ onRetryPayment }) => {
  const { paymentError, fareBreakdown, setCurrentStep, resetBookingFlow } = useBooking();

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-3xl p-6 sm:p-8 shadow-md text-center space-y-6 animate-fade-in transition-colors">
      <div className="w-16 h-16 rounded-3xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto shadow-xs">
        <AlertTriangle className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Payment Authorization Interrupted
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {paymentError?.message || 'Your bank gateway timed out before authorization was completed.'}
        </p>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs space-y-2 text-left">
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>Transaction Ref:</span>
          <span className="font-mono font-bold text-slate-900 dark:text-white">{paymentError?.paymentId || 'TXN-RETRY'}</span>
        </div>
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>Amount Held:</span>
          <span className="font-mono font-bold text-slate-900 dark:text-white">₹{fareBreakdown.totalFare}</span>
        </div>
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>Seat Hold Status:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">Berths Still Held (Protected)</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Button
          variant="secondary"
          size="md"
          onClick={() => setCurrentStep(BOOKING_STEPS.FARE_REVIEW)}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Back to Fare Review
        </Button>

        <Button
          variant="primary"
          size="md"
          onClick={onRetryPayment}
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          Retry Payment Now
        </Button>
      </div>
    </div>
  );
};
