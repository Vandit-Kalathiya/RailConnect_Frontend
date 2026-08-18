import React from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { BOOKING_STEPS } from '../../constants/index.js';
import { AlertTriangle, RotateCcw, ArrowLeft, ShieldAlert } from 'lucide-react';

export const PaymentRecovery = ({ onRetryPayment }) => {
  const { paymentError, fareBreakdown, setCurrentStep, resetBookingFlow } = useBooking();

  return (
    <div className="max-w-xl mx-auto bg-white border border-rose-200 rounded-3xl p-6 sm:p-8 shadow-md text-center space-y-6 animate-fade-in">
      <div className="w-16 h-16 rounded-3xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-xs">
        <AlertTriangle className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-900">
          Payment Authorization Interrupted
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          {paymentError?.message || 'Your bank gateway timed out before authorization was completed.'}
        </p>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2 text-left">
        <div className="flex justify-between text-slate-600">
          <span>Transaction Ref:</span>
          <span className="font-mono font-bold text-slate-900">{paymentError?.paymentId || 'TXN-RETRY'}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Amount Held:</span>
          <span className="font-mono font-bold text-slate-900">₹{fareBreakdown.totalFare}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Seat Hold Status:</span>
          <span className="font-bold text-emerald-600">Berths Still Held (Protected)</span>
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
