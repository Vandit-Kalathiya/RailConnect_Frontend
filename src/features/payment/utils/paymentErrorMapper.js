/**
 * Centralized Payment Error Mapping Engine
 *
 * Implements the 4 core financial clarity principles:
 * 1. What happened?
 * 2. Was money potentially moved?
 * 3. Is the booking confirmed?
 * 4. What should I do next?
 *
 * Never exposes raw stack traces, provider secrets, or internal DB error logs.
 */

export const ErrorSeverity = Object.freeze({
  RECOVERABLE: 'RECOVERABLE', // Safe to retry immediately with same or different method
  CHECK_STATUS: 'CHECK_STATUS', // Money may be in transit; do NOT retry yet
  FATAL: 'FATAL', // Seat hold expired or unrecoverable error
  SUPPORT: 'SUPPORT' // Contact support / manual reconciliation
});

/**
 * @typedef {Object} PaymentErrorMessage
 * @property {string} title - Short headline
 * @property {string} whatHappened - Clear description of what occurred
 * @property {string} moneyStatus - Specific statement regarding funds/debit
 * @property {string} bookingStatus - Specific statement regarding ticket/PNR
 * @property {string} nextAction - Explicit recommended step for the passenger
 * @property {string} severity - ErrorSeverity value
 * @property {string} actionType - 'RETRY_METHOD' | 'RETRY_NOW' | 'CHECK_STATUS' | 'RESTART_BOOKING' | 'CONTACT_SUPPORT'
 * @property {string} [actionLabel] - Primary CTA button text
 */

export function mapPaymentError(error) {
  if (!error) {
    return {
      title: 'Payment Encountered an Issue',
      whatHappened: 'An unexpected issue occurred while processing your request.',
      moneyStatus: 'If any money was debited by your bank, it will be automatically refunded.',
      bookingStatus: 'Your booking has not been confirmed.',
      nextAction: 'Check your payment status before retrying.',
      severity: ErrorSeverity.CHECK_STATUS,
      actionType: 'CHECK_STATUS',
      actionLabel: 'Check Status'
    };
  }

  // Extract code from ApiError object or raw string
  const rawCode = error.code || error.errorCode || (typeof error === 'string' ? error : '');
  const code = String(rawCode).toUpperCase().trim();
  const rawMessage = error.message || '';

  // 1. User Cancelled in Gateway Modal
  if (code === 'USER_CANCELLED' || rawMessage.toLowerCase().includes('user cancelled') || rawMessage.toLowerCase().includes('dismissed')) {
    return {
      title: 'Payment Cancelled',
      whatHappened: 'You closed the payment window before completing the transaction.',
      moneyStatus: 'No money has been debited from your account.',
      bookingStatus: 'Your booking has not been paid yet. Your seat hold remains active.',
      nextAction: 'Select a payment method and try again to secure your ticket.',
      severity: ErrorSeverity.RECOVERABLE,
      actionType: 'RETRY_NOW',
      actionLabel: 'Try Payment Again'
    };
  }

  // 2. Network Offline
  if (code === 'NETWORK_OFFLINE' || error.isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return {
      title: 'Internet Connection Lost',
      whatHappened: 'Your device lost connectivity during checkout.',
      moneyStatus: 'If your bank completed the transfer, your transaction is safe.',
      bookingStatus: 'Confirmation is paused until your network reconnects.',
      nextAction: 'Reconnect to the internet. We will verify your transaction automatically.',
      severity: ErrorSeverity.CHECK_STATUS,
      actionType: 'CHECK_STATUS',
      actionLabel: 'Reconnect & Check Status'
    };
  }

  // 3. Provider Outcome Unknown / Gateway Timeout
  if (code === 'PROVIDER_OUTCOME_UNKNOWN' || code === 'GATEWAY_TIMEOUT' || error.isTimeout) {
    return {
      title: "We're Checking Your Payment",
      whatHappened: 'We did not receive immediate confirmation from your bank or payment gateway.',
      moneyStatus: 'Money might have been deducted by your bank.',
      bookingStatus: 'Your booking is pending banking verification.',
      nextAction: "Please do NOT make another payment yet. Click 'Check Status' to verify with your bank.",
      severity: ErrorSeverity.CHECK_STATUS,
      actionType: 'CHECK_STATUS',
      actionLabel: 'Check Status Again'
    };
  }

  // 4. Provider Unavailable / Service Outage
  if (code === 'PROVIDER_UNAVAILABLE' || code === '503') {
    return {
      title: 'Payment Gateway Temporarily Unavailable',
      whatHappened: 'The selected payment partner is currently undergoing maintenance or high latency.',
      moneyStatus: 'No funds have been captured.',
      bookingStatus: 'Your booking is awaiting payment.',
      nextAction: 'Please choose an alternate payment method or partner to complete booking.',
      severity: ErrorSeverity.RECOVERABLE,
      actionType: 'RETRY_METHOD',
      actionLabel: 'Choose Another Payment Method'
    };
  }

  // 5. Seat Hold Expired
  if (code === 'HOLD_EXPIRED' || code === 'SEAT_HOLD_EXPIRED' || code === '410') {
    return {
      title: 'Seat Hold Expired',
      whatHappened: 'The 15-minute reservation hold window elapsed before payment could be completed.',
      moneyStatus: 'No payment was processed.',
      bookingStatus: 'The reserved seats have been released back to railway inventory.',
      nextAction: 'Search train availability to initiate a new reservation.',
      severity: ErrorSeverity.FATAL,
      actionType: 'RESTART_BOOKING',
      actionLabel: 'Search Trains Again'
    };
  }

  // 6. Payment Method Unsupported
  if (code === 'PAYMENT_METHOD_UNSUPPORTED') {
    return {
      title: 'Unsupported Payment Method',
      whatHappened: 'The requested payment channel is not supported for this transaction currency or amount.',
      moneyStatus: 'No money has moved.',
      bookingStatus: 'Your booking remains pending payment.',
      nextAction: 'Select another supported payment method (UPI, Card, or Net Banking).',
      severity: ErrorSeverity.RECOVERABLE,
      actionType: 'RETRY_METHOD',
      actionLabel: 'Select Another Method'
    };
  }

  // 7. Idempotency Key Reuse Mismatch
  if (code === 'IDEMPOTENCY_KEY_REUSE_MISMATCH') {
    return {
      title: 'Transaction Request Mismatch',
      whatHappened: 'A conflicting payment request was detected with a previously used session key.',
      moneyStatus: 'No duplicate charge occurred.',
      bookingStatus: 'Your booking state is protected against duplicate payments.',
      nextAction: 'We have renewed your session. Please retry your payment.',
      severity: ErrorSeverity.RECOVERABLE,
      actionType: 'RETRY_NOW',
      actionLabel: 'Retry Securely'
    };
  }

  // 8. Idempotency Key Required
  if (code === 'IDEMPOTENCY_KEY_REQUIRED') {
    return {
      title: 'Payment Session Error',
      whatHappened: 'Payment initiation was missing a required security token.',
      moneyStatus: 'No funds were charged.',
      bookingStatus: 'Booking is pending payment.',
      nextAction: 'Please try again. A fresh transaction key has been generated.',
      severity: ErrorSeverity.RECOVERABLE,
      actionType: 'RETRY_NOW',
      actionLabel: 'Retry Payment'
    };
  }

  // 9. Payment Not Found
  if (code === 'PAYMENT_NOT_FOUND') {
    return {
      title: 'Payment Record Not Found',
      whatHappened: 'The requested payment transaction could not be located in our system.',
      moneyStatus: 'No money has been confirmed as captured.',
      bookingStatus: 'Your booking is not confirmed.',
      nextAction: 'Return to checkout and restart payment for this booking.',
      severity: ErrorSeverity.FATAL,
      actionType: 'RESTART_BOOKING',
      actionLabel: 'Return to Booking'
    };
  }

  // 10. Provider Request Failed / Declined
  if (code === 'PROVIDER_REQUEST_FAILED' || code === 'PAYMENT_FAILED') {
    return {
      title: 'Payment Declined by Bank',
      whatHappened: 'Your bank or card issuer declined the transaction authorization.',
      moneyStatus: 'No payment was completed.',
      bookingStatus: 'Your ticket is not confirmed.',
      nextAction: 'Check your balance or card limit, or try another payment method.',
      severity: ErrorSeverity.RECOVERABLE,
      actionType: 'RETRY_METHOD',
      actionLabel: 'Try Another Method'
    };
  }

  // 11. Signature Verification Failed
  if (code === 'INVALID_WEBHOOK_SIGNATURE' || code === 'SIGNATURE_VERIFICATION_FAILED') {
    return {
      title: 'Verification Security Notice',
      whatHappened: 'The gateway security signature could not be verified by RailConnect.',
      moneyStatus: 'If money was deducted, our automated reconciliation will confirm it shortly.',
      bookingStatus: 'Confirmation is temporarily pending safety check.',
      nextAction: 'Please wait 1-2 minutes and check your booking history.',
      severity: ErrorSeverity.CHECK_STATUS,
      actionType: 'CHECK_STATUS',
      actionLabel: 'Check My Bookings'
    };
  }

  // 12. Refund Specific Errors
  if (code === 'REFUND_EXCEEDS_CAPTURED_AMOUNT') {
    return {
      title: 'Refund Limit Exceeded',
      whatHappened: 'The requested refund exceeds the total amount captured for this booking.',
      moneyStatus: 'No excess funds can be refunded.',
      bookingStatus: 'Your booking refund calculation has been adjusted.',
      nextAction: 'Contact support if you believe there is a calculation discrepancy.',
      severity: ErrorSeverity.SUPPORT,
      actionType: 'CONTACT_SUPPORT',
      actionLabel: 'Contact Support'
    };
  }

  if (code === 'REFUND_NOT_ALLOWED') {
    return {
      title: 'Refund Not Eligible',
      whatHappened: 'This booking or payment status is not currently eligible for refund processing.',
      moneyStatus: 'No refund was initiated.',
      bookingStatus: 'Your existing booking status remains unchanged.',
      nextAction: 'Review railway cancellation rules or contact passenger support.',
      severity: ErrorSeverity.SUPPORT,
      actionType: 'CONTACT_SUPPORT',
      actionLabel: 'Passenger Support'
    };
  }

  // Default Fallback
  return {
    title: 'Payment Could Not Be Completed',
    whatHappened: rawMessage || 'The payment could not be processed at this time.',
    moneyStatus: 'If your bank account was debited, it will be automatically restored within 3-5 business days.',
    bookingStatus: 'Your ticket is not confirmed.',
    nextAction: 'You can retry using the same or another payment option.',
    severity: ErrorSeverity.RECOVERABLE,
    actionType: 'RETRY_METHOD',
    actionLabel: 'Try Again'
  };
}
