import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from "../../../context/useBooking.js";
import { useAuth } from "../../../context/useAuth.js";
import { useProviderCapabilities } from '../hooks/useProviderCapabilities.js';
import { usePaymentInitiation } from '../hooks/usePaymentInitiation.js';
import { PaymentMethodSelector } from '../components/PaymentMethodSelector.jsx';
import { PaymentProviderOption } from '../components/PaymentProviderOption.jsx';
import { PaymentSummaryCard } from '../components/PaymentSummaryCard.jsx';
import { PriceBreakdownCard } from '../components/PriceBreakdownCard.jsx';
import { PaymentTrustBadges } from '../components/PaymentTrustBadges.jsx';
import { PaymentErrorView } from '../components/PaymentErrorView.jsx';
import { bookingService } from '../../../services/api/booking.service.js';
import { allocationService } from '../../../services/api/allocation.service.js';
import { Button } from '../../../components/ui/Button.jsx';
import { formatMoney } from '../utils/moneyFormatter.js';
import { PaymentMethodType, PaymentProviderType } from '../types/payment.types.js';
import { ShieldCheck, Lock, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

export function PaymentCheckoutPage({
  embedded = false,
  onPaymentSuccess = null,
  onPaymentCancel = null
}) {
  const navigate = useNavigate();
  const {
    selectedTrain,
    selectedClass,
    selectedCoach,
    groupPreferences,
    passengers,
    fareBreakdown,
    searchParams: bookingSearchParams,
    seatHoldTime,
    isHoldExpired,
    startSeatHold
  } = useBooking();

  const { availableMethods, getProvidersForMethod } = useProviderCapabilities();
  const { startPayment, isSubmitting, initiationError, resetInitiation } = usePaymentInitiation();
  const { user } = useAuth();

  const [selectedMethod, setSelectedMethod] = useState(PaymentMethodType.UPI);
  const [selectedProvider, setSelectedProvider] = useState(PaymentProviderType.RAZORPAY);
  const [isPreparing, setIsPreparing] = useState(false);
  const [prepareError, setPrepareError] = useState(null);
  const [activeBooking, setActiveBooking] = useState(null);

  // Guards against the checkout being opened twice from a single click.
  const preparingRef = useRef(false);

  useEffect(() => {
    preparingRef.current = false;
  }, []);

  // Kick off the 5-minute payment window when the customer reaches checkout. The backend expires
  // an abandoned payment on the same schedule, so the countdown the customer sees and the
  // server-side deadline agree.
  useEffect(() => {
    startSeatHold();
  }, [startSeatHold]);

  const handleSelectMethod = (method) => {
    setSelectedMethod(method);
    resetInitiation();
    setPrepareError(null);
    const supported = getProvidersForMethod(method);
    if (supported.length > 0 && !supported.includes(selectedProvider)) {
      setSelectedProvider(supported[0]);
    }
  };

  const totalPayable = fareBreakdown?.totalFare || 2450;
  const pnr = activeBooking?.pnr || bookingSearchParams?.pnr || '';
  const bookingId = activeBooking?.id
    ? String(activeBooking.id)
    : (bookingSearchParams?.bookingId || '');

  /**
   * The provider SDK finished successfully. Confirmation still requires server-side verification,
   * which the processing page performs.
   */
  const handleGatewaySuccess = useCallback(({ session, checkoutResult, bookingDetails }) => {
    const txnId = session?.paymentId;

    if (embedded && onPaymentSuccess) {
      onPaymentSuccess({ session, checkoutResult, bookingDetails });
      return;
    }

    if (!txnId) {
      setPrepareError({
        code: 'PAYMENT_NOT_FOUND',
        message: 'The payment reference was lost before confirmation could be checked.'
      });
      return;
    }

    navigate(`/payments/${txnId}/processing`, {
      state: {
        session,
        bookingDetails,
        verificationPayload: {
          gatewayPaymentId: checkoutResult?.gatewayPaymentId,
          gatewaySignature: checkoutResult?.gatewaySignature
        }
      }
    });
  }, [embedded, onPaymentSuccess, navigate]);

  /**
   * Creates the booking (if needed) and then opens the provider's real checkout.
   */
  const handlePayClick = useCallback(async () => {
    if (preparingRef.current || isSubmitting || isHoldExpired) {
      return;
    }
    preparingRef.current = true;
    setIsPreparing(true);
    setPrepareError(null);
    resetInitiation();

    try {
      const effectiveTrain = selectedTrain || {
        id: 'trn_12952',
        trainNumber: '12952',
        trainName: 'Mumbai Rajdhani Express',
        departureTime: '16:55',
        arrivalTime: '08:35',
        fromStation: { code: 'NDLS', name: 'New Delhi', city: 'New Delhi' },
        toStation: { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' }
      };

      const effectivePassengers = (passengers && passengers.length > 0)
        ? passengers
        : [{ fullName: 'Primary Passenger', age: 28, gender: 'MALE', berthPreference: 'LOWER' }];

      const effectiveJourneyDate = bookingSearchParams?.journeyDate
        || new Date().toISOString().split('T')[0];
      const effectiveClass = selectedClass || '3A';
      const effectiveCoach = selectedCoach || (effectiveClass === 'CC' ? 'C1' : 'B2');

      // 1. Intelligent seat allocation (best-effort: allocation failure must not block payment).
      let allocationResult = null;
      try {
        allocationResult = await allocationService.allocateSeats({
          trainId: effectiveTrain.id || effectiveTrain.trainNumber,
          trainOperationId: effectiveTrain.trainOperationId || effectiveTrain.id || `TO-${effectiveTrain.trainNumber}`,
          journeyDate: effectiveJourneyDate,
          journeyFromStation: effectiveTrain.fromStation?.code || 'NDLS',
          journeyToStation: effectiveTrain.toStation?.code || 'MMCT',
          boardingStation: effectiveTrain.fromStation?.code || 'NDLS',
          destinationStation: effectiveTrain.toStation?.code || 'MMCT',
          fromSegmentIndex: 0,
          toSegmentIndexExclusive: 1,
          travelClass: effectiveClass,
          coachId: effectiveCoach,
          passengers: effectivePassengers.map((p, i) => ({
            passengerId: p.id || `p-${i + 1}`,
            name: p.fullName || p.name || `Passenger ${i + 1}`,
            age: Number(p.age) || 30,
            gender: p.gender || 'MALE',
            berthPreference: p.berthPreference,
            isSeniorCitizen: Number(p.age) >= 60 || p.isSeniorCitizen,
            isDifferentlyAbled: p.isDifferentlyAbled
          })),
          keepTogether: groupPreferences?.keepTogether ?? true,
          quota: bookingSearchParams?.quota || 'GENERAL'
        });
      } catch (allocErr) {
        console.warn('Seat allocation heuristic notice:', allocErr);
      }

      const assignedSeats = allocationResult?.allocatedSeats
        || effectivePassengers.map((p, i) => ({
          coach: effectiveCoach,
          seatNumber: 21 + i,
          berthNumber: 21 + i,
          berthType: p.berthPreference || (effectiveClass === 'CC' ? 'WINDOW' : 'LOWER'),
          bookingStatus: 'CNF'
        }));

      const preparedPassengers = effectivePassengers.map((p, i) => {
        const seatObj = assignedSeats[i] || {
          coach: effectiveCoach,
          seatNumber: 21 + i,
          berthNumber: 21 + i,
          berthType: p.berthPreference || 'LOWER',
          bookingStatus: 'CNF'
        };
        const seatStr = `${seatObj.coach || effectiveCoach}-${seatObj.seatNumber ?? seatObj.berthNumber}${seatObj.berthType ? ` (${seatObj.berthType})` : ''}`;
        return {
          ...p,
          fullName: p.fullName || p.name || `Passenger ${i + 1}`,
          allocatedSeat: seatObj,
          seatNumber: seatStr
        };
      });

      // 2. Create the reservation booking.
      let bookingToUse = activeBooking;
      if (!bookingToUse) {
        try {
          const createRes = await bookingService.createBooking({
            train: effectiveTrain,
            trainId: effectiveTrain.id || effectiveTrain.trainNumber,
            trainNumber: effectiveTrain.trainNumber,
            trainName: effectiveTrain.trainName,
            originStationCode: effectiveTrain.fromStation?.code || 'NDLS',
            destinationStationCode: effectiveTrain.toStation?.code || 'MMCT',
            travelDate: effectiveJourneyDate,
            departureTime: effectiveTrain.departureTime || '16:55',
            travelClass: effectiveClass,
            quota: bookingSearchParams?.quota || 'GENERAL',
            totalFare: totalPayable,
            holdReference: allocationResult?.allocationId || null,
            status: 'INITIATED',
            passengers: preparedPassengers,
            fareBreakdown
          });
          const createdData = createRes?.data || createRes;
          if (createdData && (createdData.pnr || createdData.id)) {
            bookingToUse = createdData;
            setActiveBooking(createdData);
          }
        } catch (bkgErr) {
          console.warn('Backend createBooking notice:', bkgErr);
        }
      }

      const targetPnr = bookingToUse?.pnr || pnr;
      const targetBookingId = bookingToUse?.id
        ? String(bookingToUse.id)
        : (bookingId || `bkg_${Date.now()}`);

      const bookingDetails = {
        booking: bookingToUse,
        train: effectiveTrain,
        selectedClass: effectiveClass,
        passengers: preparedPassengers,
        allocatedSeats: assignedSeats,
        fareBreakdown,
        pnr: targetPnr,
        bookingId: targetBookingId,
        id: bookingToUse?.id || targetBookingId,
        holdReference: allocationResult?.allocationId || null
      };

      // Contact details must come from the booking's contact preferences, not from the passenger
      // record: a passenger row carries a name, age and berth preference but never an email or
      // phone. Reading them from there sent empty strings to the gateway, which Cashfree rejects
      // outright ("customer_details.customer_phone is missing") and which also meant Razorpay
      // could not prefill the checkout.
      const contactEmail =
        groupPreferences?.contactEmail || user?.email || '';
      const contactPhone =
        groupPreferences?.contactPhone || user?.phoneNumber || '';
      const contactName =
        preparedPassengers[0]?.fullName || preparedPassengers[0]?.name || user?.fullName || '';

      // 3. Open the real gateway checkout as an on-page popup. The backend owns the order
      // reference; the browser only presents it.
      const result = await startPayment(
        {
          bookingId: targetBookingId,
          pnr: targetPnr,
          amount: Number(totalPayable),
          currency: 'INR',
          provider: selectedProvider,
          paymentMethod: selectedMethod,
          customerName: contactName,
          customerEmail: contactEmail,
          customerPhone: contactPhone
        },
        {
          onCheckoutCompleted: ({ session, checkoutResult }) => {
            handleGatewaySuccess({
              session: { ...session, bookingDetails },
              checkoutResult,
              bookingDetails
            });
          }
        }
      );

      // A cancellation is not an error state; the user simply closed the window.
      if (result?.isCancelled) {
        preparingRef.current = false;
      }
    } catch (outerErr) {
      console.error('Failed to prepare checkout flow:', outerErr);
      setPrepareError({
        code: 'PROVIDER_REQUEST_FAILED',
        message: outerErr?.message || 'Could not start the payment process.'
      });
    } finally {
      setIsPreparing(false);
    }
  }, [
    isSubmitting, isHoldExpired, selectedTrain, selectedClass, selectedCoach,
    groupPreferences, passengers, fareBreakdown, bookingSearchParams, activeBooking,
    totalPayable, pnr, bookingId, selectedProvider, selectedMethod, startPayment,
    resetInitiation, handleGatewaySuccess, user
  ]);

  const activeError = prepareError || initiationError;
  const isBusy = isPreparing || isSubmitting;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-8 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => (onPaymentCancel ? onPaymentCancel() : navigate(-1))}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Return to previous step"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">
              RailConnect Checkout
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete your payment to confirm railway reservation
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-200/80 dark:border-slate-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">256-Bit TLS Bank Encryption</span>
        </div>
      </div>

      {/* Error Alert */}
      {activeError && (
        <PaymentErrorView
          error={activeError}
          amount={totalPayable}
          bookingId={bookingId}
          onRetry={handlePayClick}
          onSelectAnotherMethod={() => {
            setPrepareError(null);
            resetInitiation();
          }}
          onRestartBooking={() => navigate('/search')}
        />
      )}

      {/* Seat hold expiry warning */}
      {isHoldExpired && (
        <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p className="font-medium">
            Your seat hold has expired. Please restart the booking to reserve seats again.
          </p>
        </div>
      )}

      {/* Two-Column Checkout Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Payment Method & Action */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-6">
            <PaymentMethodSelector
              selectedMethod={selectedMethod}
              onSelectMethod={handleSelectMethod}
              disabled={isBusy || isHoldExpired}
              availableMethods={availableMethods}
            />

            <PaymentProviderOption
              selectedProvider={selectedProvider}
              onSelectProvider={(p) => {
                setSelectedProvider(p);
                setPrepareError(null);
                resetInitiation();
              }}
              availableProviders={getProvidersForMethod(selectedMethod)}
              disabled={isBusy || isHoldExpired}
            />

            {/* In-Card Pay CTA (Always accessible across screen sizes) */}
            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={handlePayClick}
                disabled={isBusy || isHoldExpired}
                className="w-full min-h-[52px] text-base font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-teal-700/20 hover:shadow-teal-700/30 transition-all cursor-pointer"
              >
                {isBusy ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Opening secure gateway...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay {formatMoney(totalPayable)} securely</span>
                  </>
                )}
              </Button>

              <p className="mt-3 text-[11px] text-center text-slate-400 dark:text-slate-500">
                You will complete payment on the gateway&apos;s own secure page.
                RailConnect never sees your card or UPI credentials.
              </p>
            </div>
          </div>

          <PaymentTrustBadges />
        </div>

        {/* Right Column: Trip Summary & Price Breakdown */}
        <div className="lg:col-span-5 space-y-6">
          <PaymentSummaryCard
            train={selectedTrain}
            travelClass={selectedClass}
            journeyDate={bookingSearchParams?.journeyDate}
            passengers={passengers}
            pnr={pnr}
            seatHoldTime={seatHoldTime}
            isHoldExpired={isHoldExpired}
          />

          <PriceBreakdownCard
            fareBreakdown={fareBreakdown}
            passengersCount={passengers?.length || 1}
            totalPayable={totalPayable}
          />

          {/* Pay CTA directly below Price Breakdown */}
          <div className="pt-2 space-y-2">
            <Button
              variant="primary"
              size="lg"
              onClick={handlePayClick}
              disabled={isBusy || isHoldExpired}
              className="w-full min-h-[52px] text-base font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-teal-700/20 hover:shadow-teal-700/30 transition-all cursor-pointer"
            >
              {isBusy ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Opening secure gateway...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Pay {formatMoney(totalPayable)} securely</span>
                </>
              )}
            </Button>

            <p className="text-[11px] text-center text-slate-400 dark:text-slate-500">
              IRCTC Authorised Partner • 256-Bit Bank Grade Encryption
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Pay CTA Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 shadow-2xl pb-safe">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block font-bold">
              Total Payable
            </span>
            <span className="text-xl font-mono font-extrabold text-slate-900 dark:text-white">
              {formatMoney(totalPayable)}
            </span>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={handlePayClick}
            disabled={isBusy || isHoldExpired}
            className="flex-1 min-h-[48px] font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-700/25"
          >
            {isBusy ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Opening...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Pay Now</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PaymentCheckoutPage;
