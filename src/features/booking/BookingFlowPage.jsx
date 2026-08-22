import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { BOOKING_STEPS } from '../../constants/index.js';
import { SeatHoldTimer } from './SeatHoldTimer.jsx';
import { CoachSeatMap } from './CoachSeatMap.jsx';
import { PassengerForm } from './PassengerForm.jsx';
import { FareReview } from './FareReview.jsx';
import { PaymentModal } from './PaymentModal.jsx';
import { PaymentRecovery } from './PaymentRecovery.jsx';
import { Check, ShieldCheck, ArrowLeft, ArrowRight } from 'lucide-react';

export const BookingFlowPage = () => {
  const { currentStep, setCurrentStep, selectedTrain, selectedClass } = useBooking();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const steps = [
    { id: BOOKING_STEPS.SEAT_SELECTION, label: 'Coach & Seats' },
    { id: BOOKING_STEPS.PASSENGER_DETAILS, label: 'Passenger Info' },
    { id: BOOKING_STEPS.FARE_REVIEW, label: 'Review & Pay' }
  ];

  const getCurrentStepIndex = () => {
    if (currentStep === BOOKING_STEPS.SEAT_SELECTION) return 0;
    if (currentStep === BOOKING_STEPS.PASSENGER_DETAILS) return 1;
    if (currentStep === BOOKING_STEPS.FARE_REVIEW || currentStep === BOOKING_STEPS.PAYMENT) return 2;
    return 0;
  };

  const activeIndex = getCurrentStepIndex();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
      {/* Top Stepper Breadcrumb Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4 transition-colors">
        {/* Step Progress Pills */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          {steps.map((step, idx) => {
            const isCompleted = activeIndex > idx;
            const isCurrent = activeIndex === idx;

            return (
              <div key={step.id} className="flex items-center gap-2 shrink-0">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-blue-600 dark:bg-blue-500 text-white shadow-sm shadow-blue-500/30 ring-4 ring-blue-100 dark:ring-blue-900/50'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </div>
                <span
                  className={`text-xs font-bold ${
                    isCurrent 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : isCompleted 
                      ? 'text-slate-900 dark:text-white' 
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
                {idx < steps.length - 1 && (
                  <div className="w-8 sm:w-16 h-[2px] bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Seat Hold Session Alert */}
        <SeatHoldTimer />
      </div>

      {/* Main Step Render Container */}
      <main>
        {currentStep === BOOKING_STEPS.SEAT_SELECTION && <CoachSeatMap />}
        {currentStep === BOOKING_STEPS.PASSENGER_DETAILS && <PassengerForm />}
        {currentStep === BOOKING_STEPS.FARE_REVIEW && (
          <FareReview onOpenPaymentModal={() => setIsPaymentModalOpen(true)} />
        )}
        {currentStep === BOOKING_STEPS.PAYMENT_FAILED && (
          <PaymentRecovery onRetryPayment={() => setIsPaymentModalOpen(true)} />
        )}
      </main>

      {/* Payment Gateway Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
      />
    </div>
  );
};
