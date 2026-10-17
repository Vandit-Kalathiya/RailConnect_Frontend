import { PaymentStatus, PaymentUiState } from '../types/payment.types.js';

/**
 * Normalizes backend PaymentStatus into human-focused UI state.
 *
 * CRITICAL FINANCIAL INVARIANT:
 * PENDING != SUCCESS
 * Payment initiation success does NOT mean payment success.
 * Client callback does NOT mean payment success.
 * Only authoritative backend status 'CAPTURED' maps to PaymentUiState.SUCCESS.
 *
 * @param {string} backendStatus - Raw status from Payment Service
 * @param {object} [options]
 * @param {boolean} [options.isPollingTimeout] - Set true if bounded polling timed out without confirmation
 * @param {boolean} [options.isAmbiguousNetwork] - Set true if network dropped during verification
 * @returns {string} One of PaymentUiState values
 */
export function getPaymentUiState(backendStatus, options = {}) {
  if (options.isAmbiguousNetwork) {
    return PaymentUiState.UNKNOWN_OUTCOME;
  }

  if (options.isPollingTimeout) {
    return PaymentUiState.TIMEOUT;
  }

  if (!backendStatus) {
    return PaymentUiState.IDLE;
  }

  const normalized = String(backendStatus).toUpperCase().trim();

  switch (normalized) {
    case PaymentStatus.INITIATED:
      return PaymentUiState.CREATING;

    case PaymentStatus.PENDING:
      return PaymentUiState.PROCESSING;

    case PaymentStatus.AUTHORIZED:
      return PaymentUiState.PROCESSING;

    case PaymentStatus.CAPTURED:
      return PaymentUiState.SUCCESS;

    case PaymentStatus.PARTIALLY_REFUNDED:
      return PaymentUiState.PARTIALLY_REFUNDED;

    case PaymentStatus.REFUNDED:
      return PaymentUiState.REFUNDED;

    case PaymentStatus.FAILED:
      return PaymentUiState.FAILED;

    case PaymentStatus.EXPIRED:
      return PaymentUiState.EXPIRED;

    case PaymentStatus.DISPUTED:
      return PaymentUiState.DISPUTED;

    default:
      return PaymentUiState.UNKNOWN_OUTCOME;
  }
}

/**
 * Returns user-facing, calm, factual badge copy and colors for a payment status.
 */
export function getPaymentStatusMeta(backendStatus) {
  const uiState = getPaymentUiState(backendStatus);

  switch (uiState) {
    case PaymentUiState.SUCCESS:
      return {
        label: 'Payment Confirmed',
        variant: 'success',
        colorClass: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-900',
        description: 'Payment authorized and settled by banking network.'
      };

    case PaymentUiState.PROCESSING:
    case PaymentUiState.CREATING:
      return {
        label: 'Confirming with Bank',
        variant: 'neutral',
        colorClass: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-900',
        description: 'Waiting for final confirmation from payment gateway.'
      };

    case PaymentUiState.TIMEOUT:
    case PaymentUiState.UNKNOWN_OUTCOME:
      return {
        label: 'Verification in Progress',
        variant: 'warning',
        colorClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900',
        description: "Checking status with banking partner. Please don't make another payment."
      };

    case PaymentUiState.PARTIALLY_REFUNDED:
      return {
        label: 'Partially Refunded',
        variant: 'info',
        colorClass: 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-900',
        description: 'A partial refund was credited to your original payment source.'
      };

    case PaymentUiState.REFUNDED:
      return {
        label: 'Fully Refunded',
        variant: 'info',
        colorClass: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-900',
        description: 'Refund fully processed to original payment method.'
      };

    case PaymentUiState.FAILED:
      return {
        label: 'Payment Declined',
        variant: 'error',
        colorClass: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-900',
        description: 'The transaction was declined by your bank or payment provider.'
      };

    case PaymentUiState.EXPIRED:
      return {
        label: 'Session Expired',
        variant: 'error',
        colorClass: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
        description: 'The payment window for this reservation expired.'
      };

    case PaymentUiState.DISPUTED:
      return {
        label: 'Payment Under Review',
        variant: 'warning',
        colorClass: 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-900',
        description: 'This transaction is flagged for review. Contact passenger support.'
      };

    default:
      return {
        label: 'Status Pending',
        variant: 'neutral',
        colorClass: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
        description: 'Payment status is currently updating.'
      };
  }
}
