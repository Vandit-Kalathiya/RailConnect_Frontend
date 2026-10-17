/**
 * Canonical RailConnect Payment Domain Types
 * Exactly matches the backend payment-service models, enums, and lifecycle contracts.
 */

export const PaymentStatus = Object.freeze({
  INITIATED: 'INITIATED',
  PENDING: 'PENDING',
  AUTHORIZED: 'AUTHORIZED',
  CAPTURED: 'CAPTURED',
  PARTIALLY_REFUNDED: 'PARTIALLY_REFUNDED',
  REFUNDED: 'REFUNDED',
  FAILED: 'FAILED',
  EXPIRED: 'EXPIRED',
  DISPUTED: 'DISPUTED'
});

export const PaymentProviderType = Object.freeze({
  RAZORPAY: 'RAZORPAY',
  CASHFREE: 'CASHFREE'
});

export const PaymentMethodType = Object.freeze({
  UPI: 'UPI',
  CARD: 'CARD',
  NET_BANKING: 'NET_BANKING',
  NETBANKING: 'NETBANKING',
  WALLET: 'WALLET'
});

export const RefundStatus = Object.freeze({
  REFUND_REQUESTED: 'REFUND_REQUESTED',
  REFUND_PROCESSING: 'REFUND_PROCESSING',
  REFUND_COMPLETED: 'REFUND_COMPLETED',
  REFUND_FAILED: 'REFUND_FAILED'
});

export const PaymentUiState = Object.freeze({
  IDLE: 'IDLE',
  CREATING: 'CREATING',
  WAITING_FOR_USER: 'WAITING_FOR_USER',
  PROCESSING: 'PROCESSING',
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  EXPIRED: 'EXPIRED',
  PARTIALLY_REFUNDED: 'PARTIALLY_REFUNDED',
  REFUNDED: 'REFUNDED',
  DISPUTED: 'DISPUTED',
  UNKNOWN_OUTCOME: 'UNKNOWN_OUTCOME',
  TIMEOUT: 'TIMEOUT'
});

/**
 * Check if backend status is terminal for the initial checkout lifecycle.
 * Note: CAPTURED is terminal for checkout (money paid).
 */
export function isTerminalCheckoutStatus(status) {
  return [
    PaymentStatus.CAPTURED,
    PaymentStatus.FAILED,
    PaymentStatus.EXPIRED,
    PaymentStatus.REFUNDED,
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.DISPUTED
  ].includes(status);
}

/**
 * Check if refund status is terminal.
 */
export function isTerminalRefundStatus(status) {
  return [
    RefundStatus.REFUND_COMPLETED,
    RefundStatus.REFUND_FAILED
  ].includes(status);
}
