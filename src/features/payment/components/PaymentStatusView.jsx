import { ShieldCheck, Clock, RefreshCw } from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';
import { formatMoney } from '../utils/moneyFormatter.js';

export function PaymentStatusView({
  transactionId,
  bookingId,
  pnr,
  amount,
  isTimeout = false,
  onRecheck,
  onViewBooking
}) {
  return (
    <div className="max-w-md mx-auto py-10 px-4 text-center space-y-6">
      {/* Animated Visual Status Cue */}
      <div className="relative inline-flex items-center justify-center">
        {isTimeout ? (
          <div className="w-20 h-20 rounded-full bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Clock className="w-10 h-10 animate-pulse" />
          </div>
        ) : (
          <>
            <div className="w-20 h-20 rounded-full border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400 animate-spin" />
            <ShieldCheck className="w-8 h-8 text-blue-600 dark:text-blue-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </>
        )}
      </div>

      {/* Main Copy */}
      <div className="space-y-2">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {isTimeout ? "We're Still Confirming Your Payment" : 'Confirming Your Payment'}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          {isTimeout
            ? "Your bank has processed the payment, but final settlement confirmation from the railway gateway is taking longer than usual. Please do not make another payment."
            : 'Your bank has responded. We are verifying the cryptographic transaction signature with the Payment Service.'}
        </p>
      </div>

      {/* Transaction Details Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-left text-xs space-y-2 shadow-xs">
        {amount && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Amount:</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">{formatMoney(amount)}</span>
          </div>
        )}
        {bookingId && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Booking ID:</span>
            <span className="font-mono font-medium text-slate-900 dark:text-white">{bookingId}</span>
          </div>
        )}
        {pnr && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">PNR Reference:</span>
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{pnr}</span>
          </div>
        )}
        {transactionId && (
          <div className="flex justify-between py-1">
            <span className="text-slate-500 dark:text-slate-400">Transaction ID:</span>
            <span className="font-mono text-slate-600 dark:text-slate-300 text-[11px] truncate max-w-[180px]">
              {transactionId}
            </span>
          </div>
        )}
      </div>

      {/* Reassurance Notice */}
      <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200 text-left space-y-1">
        <span className="font-bold block">Safe Transaction Guarantee</span>
        <p className="text-[11px] text-blue-800/80 dark:text-blue-300/80 leading-relaxed">
          You can safely leave or refresh this page. If money has been debited from your account, your seat reservation is secured and will appear in your booking history.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        {onRecheck && (
          <Button
            variant="primary"
            size="md"
            onClick={onRecheck}
            className="w-full sm:w-auto flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Check Status Now
          </Button>
        )}
        {onViewBooking && (
          <Button
            variant="outline"
            size="md"
            onClick={onViewBooking}
            className="w-full sm:w-auto"
          >
            View My Bookings
          </Button>
        )}
      </div>
    </div>
  );
}
