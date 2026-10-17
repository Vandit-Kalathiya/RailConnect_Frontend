import { useState } from 'react';
import {
  XCircle,
  Clock,
  RefreshCw,
  RotateCcw,
  Copy,
  Check,
  ArrowLeft
} from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';
import { mapPaymentError, ErrorSeverity } from '../utils/paymentErrorMapper.js';
import { formatMoney } from '../utils/moneyFormatter.js';

export function PaymentErrorView({
  error,
  transactionId,
  bookingId,
  amount,
  onRetry,
  onSelectAnotherMethod,
  onCheckStatus,
  onRestartBooking
}) {
  const [copied, setCopied] = useState(false);
  const errorDetails = mapPaymentError(error);

  const handleCopyRef = () => {
    const textToCopy = transactionId || bookingId || 'N/A';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isCheckStatus = errorDetails.actionType === 'CHECK_STATUS';
  const isFatal = errorDetails.severity === ErrorSeverity.FATAL;

  return (
    <div className="max-w-lg mx-auto py-8 px-4 space-y-6">
      {/* Icon Cue */}
      <div className="flex flex-col items-center text-center space-y-3">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center ${
            isCheckStatus
              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400'
              : 'bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400'
          }`}
        >
          {isCheckStatus ? (
            <Clock className="w-8 h-8" />
          ) : (
            <XCircle className="w-8 h-8" />
          )}
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {errorDetails.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
            {errorDetails.whatHappened}
          </p>
        </div>
      </div>

      {/* 3-Point Financial Clarity Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4.5 space-y-3 shadow-xs text-xs">
        {amount && (
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800 font-bold">
            <span className="text-slate-500 dark:text-slate-400">Attempted Amount:</span>
            <span className="font-mono text-slate-900 dark:text-white">{formatMoney(amount)}</span>
          </div>
        )}

        <div className="flex items-start gap-3 py-1">
          <div className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 mt-1.5 shrink-0" />
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">
              Financial Status
            </span>
            <span className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed block">
              {errorDetails.moneyStatus}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3 py-1 border-t border-slate-100 dark:border-slate-800">
          <div className="w-2 h-2 rounded-full bg-amber-600 dark:bg-amber-400 mt-1.5 shrink-0" />
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">
              Ticket Reservation
            </span>
            <span className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed block">
              {errorDetails.bookingStatus}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3 py-1 border-t border-slate-100 dark:border-slate-800">
          <div className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-1.5 shrink-0" />
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">
              Recommended Next Step
            </span>
            <span className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed block">
              {errorDetails.nextAction}
            </span>
          </div>
        </div>
      </div>

      {/* Transaction References for Support */}
      {(transactionId || bookingId) && (
        <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs">
          <div className="min-w-0 pr-2">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
              Transaction Reference
            </span>
            <span className="font-mono text-slate-700 dark:text-slate-300 truncate block">
              {transactionId || bookingId}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyRef}
            className="flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy
              </>
            )}
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
        {errorDetails.actionType === 'CHECK_STATUS' && onCheckStatus && (
          <Button
            variant="primary"
            size="md"
            onClick={onCheckStatus}
            className="w-full flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Check Status Again
          </Button>
        )}

        {(errorDetails.actionType === 'RETRY_NOW' || errorDetails.actionType === 'RETRY_METHOD') && onRetry && (
          <Button
            variant="primary"
            size="md"
            onClick={onRetry}
            className="w-full flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> {errorDetails.actionLabel || 'Retry Payment'}
          </Button>
        )}

        {onSelectAnotherMethod && (
          <Button
            variant="outline"
            size="md"
            onClick={onSelectAnotherMethod}
            className="w-full"
          >
            Change Payment Method
          </Button>
        )}

        {isFatal && onRestartBooking && (
          <Button
            variant="primary"
            size="md"
            onClick={onRestartBooking}
            className="w-full flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Start New Booking
          </Button>
        )}
      </div>
    </div>
  );
}
