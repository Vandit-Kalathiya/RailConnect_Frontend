import { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useBooking } from "../../../context/useBooking.js";
import { bookingService } from '../../../services/api/booking.service.js';
import { usePaymentStatus } from '../hooks/usePaymentStatus.js';
import { PaymentStatusView } from '../components/PaymentStatusView.jsx';
import { PaymentErrorView } from '../components/PaymentErrorView.jsx';
import { CollapsibleReceipt } from '../components/CollapsibleReceipt.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { CheckCircle2, Ticket } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PaymentStatus } from '../types/payment.types.js';
import { formatMoney } from '../utils/moneyFormatter.js';
import { BOOKING_STEPS } from '../../../constants/index.js';

export function PaymentProcessingPage() {
  const { transactionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { setLastConfirmedBooking, setCurrentStep } = useBooking();

  const session = location.state?.session;
  const verificationPayload = location.state?.verificationPayload;
  const bookingDetails = location.state?.bookingDetails || session?.bookingDetails;

  const [isSuccessAcknowledged, setIsSuccessAcknowledged] = useState(false);

  const {
    paymentData,
    rawStatus,
    uiState,
    isTimeout,
    pollCount,
    recheckStatus
  } = usePaymentStatus(transactionId, {
    autoStart: true,
    verificationPayload,
    onSuccess: async (confirmedPayment) => {
      const targetPnr = confirmedPayment?.pnr || bookingDetails?.pnr;
      const seatList = bookingDetails?.allocatedSeats?.map((s) => {
        if (typeof s === 'string') return s;
        const num = s.seatNumber ?? s.berthNumber;
        return `${s.coach || 'B2'}-${num}${s.berthType ? ` (${s.berthType})` : ''}`;
      }) || null;

      let confirmedBackendBooking = null;
      if (targetPnr) {
        try {
          const cnfRes = await bookingService.confirmBooking(targetPnr, {
            holdReference: bookingDetails?.holdReference,
            allocatedSeats: seatList,
            status: 'CONFIRMED'
          });
          confirmedBackendBooking = cnfRes?.data || cnfRes;
        } catch (cnfErr) {
          console.warn('Booking confirm API call notice:', cnfErr);
        }
      }

      // Sync into BookingContext
      if (confirmedBackendBooking && confirmedBackendBooking.pnr) {
        setLastConfirmedBooking({
          ...confirmedBackendBooking,
          payment: confirmedPayment
        });
      } else if (bookingDetails) {
        const enrichedBooking = {
          ...bookingDetails,
          id: confirmedPayment.bookingId || bookingDetails.bookingId,
          pnr: targetPnr,
          payment: confirmedPayment,
          status: 'CONFIRMED'
        };
        setLastConfirmedBooking(enrichedBooking);
      }
      setCurrentStep(BOOKING_STEPS.CONFIRMED);
      setIsSuccessAcknowledged(true);
      try {
        confetti({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.55 }
        });
      } catch {
        // fallback
      }
    }
  });

  const currentPayment = paymentData || session || {};
  const amount = currentPayment.amount || bookingDetails?.fareBreakdown?.totalFare || 2450;
  const pnr = currentPayment.pnr || bookingDetails?.pnr || '4820193850';
  const bookingId = currentPayment.bookingId || bookingDetails?.id;

  // 1. Terminal Success State
  if (rawStatus === PaymentStatus.CAPTURED || isSuccessAcknowledged) {
    return (
      <div className="max-w-2xl mx-auto py-10 px-4 sm:px-6 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-xs">
          {/* Subtle Success Motion */}
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-50 dark:ring-emerald-950/40">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 uppercase tracking-wider inline-block">
              Payment Confirmed &amp; Verified
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">
              Booking Successfully Confirmed!
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Your PRS ticket has been issued and confirmation sent via email &amp; SMS.
            </p>
          </div>

          {/* Quick Details Box */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 text-left text-xs space-y-2">
            <div className="flex justify-between items-center py-1 border-b border-slate-200/60 dark:border-slate-700/60">
              <span className="text-slate-500 dark:text-slate-400">Railway PNR:</span>
              <span className="font-mono text-base font-extrabold text-teal-700 dark:text-teal-300 tabular-nums">{pnr}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-200/60 dark:border-slate-700/60">
              <span className="text-slate-500 dark:text-slate-400">Amount Paid:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">{formatMoney(amount)}</span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-500 dark:text-slate-400">Status:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">CAPTURED / CNF</span>
            </div>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/confirmation')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 font-extrabold"
            >
              <Ticket className="w-4 h-4" /> View Ticket &amp; PNR Status
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/trips')}
              className="w-full sm:w-auto"
            >
              Go to My Trips
            </Button>
          </div>
        </div>

        {/* Collapsible Technical Receipt */}
        <CollapsibleReceipt payment={currentPayment} pnr={pnr} />
      </div>
    );
  }

  // 2. Terminal Failure State
  if (rawStatus === PaymentStatus.FAILED || rawStatus === PaymentStatus.EXPIRED) {
    return (
      <PaymentErrorView
        error={{
          code: rawStatus === PaymentStatus.EXPIRED ? 'HOLD_EXPIRED' : 'PROVIDER_REQUEST_FAILED',
          message: 'Payment authorization was declined or timed out.'
        }}
        transactionId={transactionId}
        bookingId={bookingId}
        amount={amount}
        onRetry={() => navigate('/booking')}
        onSelectAnotherMethod={() => navigate('/booking')}
        onRestartBooking={() => navigate('/search')}
      />
    );
  }

  // 3. In-Progress Bounded Polling / Timeout Unknown State
  return (
    <div className="max-w-xl mx-auto py-6">
      <PaymentStatusView
        uiState={uiState}
        transactionId={transactionId}
        bookingId={bookingId}
        pnr={pnr}
        amount={amount}
        pollCount={pollCount}
        isTimeout={isTimeout}
        onRecheck={recheckStatus}
        onViewBooking={() => navigate('/trips')}
      />
    </div>
  );
}

export default PaymentProcessingPage;
