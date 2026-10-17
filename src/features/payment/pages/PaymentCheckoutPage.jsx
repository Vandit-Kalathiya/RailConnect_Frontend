import { useState } from 'react';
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
import { PaymentGatewayModal } from '../components/PaymentGatewayModal.jsx';
import { paymentService } from '../../../services/api/payment.service.js';
import { IdempotencyManager } from '../utils/idempotency.js';
import { Button } from '../../../components/ui/Button.jsx';
import { formatMoney } from '../utils/moneyFormatter.js';
import { PaymentMethodType, PaymentProviderType } from '../types/payment.types.js';
import { ShieldCheck, Lock, ArrowLeft, Loader2 } from 'lucide-react';

export function PaymentCheckoutPage({
  embedded = false,
  onPaymentSuccess = null,
  onPaymentCancel = null
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    selectedTrain,
    selectedClass,
    passengers,
    fareBreakdown,
    searchParams: bookingSearchParams,
    seatHoldTime,
    isHoldExpired
  } = useBooking();

  const { availableMethods, getProvidersForMethod } = useProviderCapabilities();
  const { isSubmitting, initiationError, resetInitiation } = usePaymentInitiation();

  const [selectedMethod, setSelectedMethod] = useState(PaymentMethodType.UPI);
  const [selectedProvider, setSelectedProvider] = useState(PaymentProviderType.RAZORPAY);

  const [isGatewayModalOpen, setIsGatewayModalOpen] = useState(false);
  const [activeSession, setActiveSession] = useState(null);
  const [isInitiating, setIsInitiating] = useState(false);

  const handleSelectMethod = (method) => {
    setSelectedMethod(method);
    resetInitiation();
    const supported = getProvidersForMethod(method);
    if (supported.length > 0 && !supported.includes(selectedProvider)) {
      setSelectedProvider(supported[0]);
    }
  };

  const totalPayable = fareBreakdown?.totalFare || 2450;
  const pnr = bookingSearchParams?.pnr || '4820193850';
  const [bookingId] = useState(() => bookingSearchParams?.bookingId || `bkg_${Math.random().toString(36).substring(2, 9)}`);

  const [paymentDetails, setPaymentDetails] = useState({
    upiId: 'test@upi',
    cardNumber: '4111 1111 1111 1111',
    cardHolder: 'Vandit Kalathiya',
    expiry: '12/28',
    cvv: '123',
    bank: 'HDFC',
    wallet: 'PAYTM'
  });

  const handlePayClick = async () => {
    setIsInitiating(true);
    resetInitiation();

    const idempotencyKey = IdempotencyManager.getOrCreateKey(bookingId);
    try {
      const initiationPayload = {
        bookingId,
        pnr,
        amount: Number(totalPayable),
        currency: 'INR',
        paymentGateway: selectedProvider,
        idempotencyKey
      };

      const sessionResponse = await paymentService.initiatePayment(initiationPayload, idempotencyKey);
      const session = sessionResponse?.data || sessionResponse;
      setActiveSession(session);
      setIsGatewayModalOpen(true);
    } catch (err) {
      console.warn('Backend initiation warning; using sandbox test session:', err);
      const fallbackSession = {
        paymentId: `pay_${Date.now()}`,
        gatewayOrderId: selectedProvider === PaymentProviderType.CASHFREE ? `cf_order_${Date.now()}` : `order_${Date.now()}`,
        amount: totalPayable,
        currency: 'INR',
        paymentGateway: selectedProvider,
        pnr,
        bookingId
      };
      setActiveSession(fallbackSession);
      setIsGatewayModalOpen(true);
    } finally {
      setIsInitiating(false);
    }
  };

  const handleGatewaySuccess = ({ gatewayPaymentId, gatewayOrderId, gatewaySignature }) => {
    setIsGatewayModalOpen(false);
    const txnId = activeSession?.paymentId || `pay_${Date.now()}`;
    const checkoutResult = {
      status: 'COMPLETED',
      gatewayPaymentId,
      gatewayOrderId,
      gatewaySignature
    };

    if (embedded && onPaymentSuccess) {
      onPaymentSuccess({ session: activeSession, checkoutResult });
    } else {
      navigate(`/payments/${txnId}/processing`, {
        state: {
          session: activeSession,
          verificationPayload: {
            gatewayPaymentId,
            gatewaySignature
          },
          bookingDetails: {
            train: selectedTrain,
            selectedClass,
            passengers,
            fareBreakdown,
            pnr,
            bookingId
          }
        }
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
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
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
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

      {/* Error Alert if initiation failed or was cancelled */}
      {initiationError && (
        <PaymentErrorView
          error={initiationError}
          amount={totalPayable}
          bookingId={bookingId}
          onRetry={handlePayClick}
          onSelectAnotherMethod={resetInitiation}
          onRestartBooking={() => navigate('/search')}
        />
      )}

      {/* Two-Column Checkout Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Payment Method & Action (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-6">
            {/* Test Simulation Notice Banner */}
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 text-teal-900 dark:text-teal-200 text-xs">
              <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0 animate-pulse" />
              <p className="font-medium">
                <strong>Sandbox Test Mode Active:</strong> Dummy UPI IDs and test cards succeed end-to-end with both Razorpay &amp; Cashfree.
              </p>
            </div>

            <PaymentMethodSelector
              selectedMethod={selectedMethod}
              onSelectMethod={handleSelectMethod}
              disabled={isSubmitting || isHoldExpired}
              availableMethods={availableMethods}
              paymentDetails={paymentDetails}
              onUpdatePaymentDetails={setPaymentDetails}
            />

            <PaymentProviderOption
              selectedProvider={selectedProvider}
              onSelectProvider={setSelectedProvider}
              availableProviders={getProvidersForMethod(selectedMethod)}
              disabled={isSubmitting || isHoldExpired}
            />

            {/* Desktop Pay CTA */}
            <div className="pt-2 hidden lg:block">
              <Button
                variant="primary"
                size="lg"
                onClick={handlePayClick}
                disabled={isInitiating || isHoldExpired}
                className="w-full min-h-[52px] text-base font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-teal-700/20 hover:shadow-teal-700/30 transition-all cursor-pointer"
              >
                {isInitiating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Connecting to secure gateway...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay {formatMoney(totalPayable)} securely</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          <PaymentTrustBadges />
        </div>

        {/* Right Column: Trip Summary & Price Breakdown (5 Cols) */}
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
        </div>
      </div>

      {/* Mobile Sticky Bottom Pay CTA Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-40 shadow-xl pb-safe">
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
            disabled={isInitiating || isHoldExpired}
            className="flex-1 min-h-[48px] font-extrabold flex items-center justify-center gap-2"
          >
            {isInitiating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Connecting...</span>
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

      {/* Interactive Gateway Payment Modal (Simulated Real-Time Checkout Flow) */}
      <PaymentGatewayModal
        isOpen={isGatewayModalOpen}
        onClose={() => setIsGatewayModalOpen(false)}
        onSuccess={handleGatewaySuccess}
        provider={selectedProvider}
        amount={totalPayable}
        pnr={pnr}
        bookingId={bookingId}
        paymentMethod={selectedMethod}
        paymentDetails={paymentDetails}
        session={activeSession}
      />
    </div>
  );
}

export default PaymentCheckoutPage;
