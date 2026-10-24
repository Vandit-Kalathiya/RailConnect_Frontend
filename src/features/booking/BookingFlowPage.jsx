import { useBooking } from '../../context/useBooking.js';
import { BOOKING_STEPS } from '../../constants/index.js';
import { SeatHoldTimer } from './SeatHoldTimer.jsx';
import { PassengerForm } from './PassengerForm.jsx';
import { FareReview } from './FareReview.jsx';
import { PaymentRecovery } from './PaymentRecovery.jsx';
import { PaymentCheckoutPage } from '../payment/index.js';
import { Button } from '../../components/ui/Button.jsx';
import { Check, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { useNavigate } from 'react-router-dom';
import { isTrainDeparted } from '../../utils/validation/validators.js';
import { useEffect, useState } from 'react';

export const BookingFlowPage = () => {
  const navigate = useNavigate();
  const { currentStep, setCurrentStep, selectedTrain, searchParams, resetBookingFlow } = useBooking();

  const journeyDate = searchParams?.journeyDate || new Date().toISOString().split('T')[0];
  const [isDeparted, setIsDeparted] = useState(() =>
    selectedTrain ? (selectedTrain.departed === true || isTrainDeparted(selectedTrain.departureTime, journeyDate)) : false
  );

  useEffect(() => {
    const check = () => {
      if (selectedTrain) {
        setIsDeparted(selectedTrain.departed === true || isTrainDeparted(selectedTrain.departureTime, journeyDate));
      }
    };
    check();
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, [selectedTrain, journeyDate]);

  /**
   * The booking flow only makes sense with a train selected.
   *
   * `SEARCH` means the user abandoned the current train (via "Change Train") or refreshed on a
   * stale session, so there is nothing to render here. Send them back to the results instead of
   * silently showing the Passenger Details form, which previously made "Change Train" look broken.
   */
  useEffect(() => {
    if (!selectedTrain || currentStep === BOOKING_STEPS.SEARCH) {
      navigate('/search', { replace: true });
    }
  }, [selectedTrain, currentStep, navigate]);

  const steps = [
    { id: BOOKING_STEPS.PASSENGER_DETAILS, label: 'Passenger details' },
    { id: BOOKING_STEPS.FARE_REVIEW, label: 'Review booking' },
    { id: BOOKING_STEPS.PAYMENT, label: 'Payment' }
  ];

  const getCurrentStepIndex = () => {
    if (currentStep === BOOKING_STEPS.PASSENGER_DETAILS) return 0;
    if (currentStep === BOOKING_STEPS.FARE_REVIEW) return 1;
    if (currentStep === BOOKING_STEPS.PAYMENT || currentStep === BOOKING_STEPS.PAYMENT_PROCESSING) return 2;
    return 0;
  };

  const activeIndex = getCurrentStepIndex();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
      {/* Top Stepper Breadcrumb Header */}
      <div className="rc-card p-5 space-y-4">
        {/* Step Progress Pills with Railway Line Motif */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          {steps.map((step, idx) => {
            const isCompleted = activeIndex > idx;
            const isCurrent = activeIndex === idx;

            return (
              <div
                key={step.id}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex items-center gap-2.5 shrink-0"
              >
                <div
                  className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all',
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-primary text-primary-foreground shadow-xs ring-4 ring-primary/20'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </div>
                <span
                  className={cn(
                    'text-xs font-bold transition-colors',
                    isCurrent
                      ? 'text-primary'
                      : isCompleted
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  {step.label}
                </span>
                {idx < steps.length - 1 && (
                  <div className="w-8 sm:w-16 h-[2px] bg-border mx-1 hidden sm:block" />
                )}
              </div>
            );
          })}
        </div>

        {/* Seat Hold Session Alert */}
        {!isDeparted && <SeatHoldTimer />}
      </div>

      {/* Main Step Render Container */}
      {isDeparted ? (
        <div className="rc-card p-8 text-center space-y-4 border-rose-300 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-300 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Booking Closed — Train Already Departed
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {selectedTrain?.trainName ? (
              <>
                <strong>{selectedTrain.trainName} ({selectedTrain.trainNumber})</strong> departed at{' '}
                <strong>{selectedTrain.departureTime}</strong> on <strong>{journeyDate}</strong>. Bookings cannot be completed for departed trains.
              </>
            ) : (
              'This train has already departed. Bookings cannot be completed for departed trains.'
            )}
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Button
              variant="primary"
              onClick={() => {
                resetBookingFlow();
                navigate('/search');
              }}
            >
              Search Available Trains
            </Button>
          </div>
        </div>
      ) : (
        <main>
          {currentStep === BOOKING_STEPS.PASSENGER_DETAILS && <PassengerForm />}
          {currentStep === BOOKING_STEPS.FARE_REVIEW && (
            <FareReview onOpenPaymentModal={() => setCurrentStep(BOOKING_STEPS.PAYMENT)} />
          )}
          {(currentStep === BOOKING_STEPS.PAYMENT || currentStep === BOOKING_STEPS.PAYMENT_PROCESSING) && (
            <PaymentCheckoutPage
              embedded={true}
              onPaymentCancel={() => setCurrentStep(BOOKING_STEPS.FARE_REVIEW)}
            />
          )}
          {currentStep === BOOKING_STEPS.PAYMENT_FAILED && (
            <PaymentRecovery onRetryPayment={() => setCurrentStep(BOOKING_STEPS.PAYMENT)} />
          )}
        </main>
      )}
    </div>
  );
};

export default BookingFlowPage;
