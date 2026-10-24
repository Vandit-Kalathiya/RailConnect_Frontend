import { useState, useCallback, useRef } from 'react';
import { paymentService } from '../../../services/api/payment.service.js';
import { IdempotencyManager } from '../utils/idempotency.js';
import { PaymentProviderType } from '../types/payment.types.js';
import { razorpayAdapter } from '../providers/razorpayAdapter.js';
import { cashfreeAdapter } from '../providers/cashfreeAdapter.js';
import { mapPaymentError } from '../utils/paymentErrorMapper.js';

/**
 * Drives the real provider checkout.
 *
 * Flow: create the order/session on the backend → open the provider's own SDK with the values the
 * backend returned → hand the client result to the caller for server-side verification.
 *
 * A `COMPLETED` client result is never treated as a confirmed payment here; only the backend can
 * confirm that, after verifying the Razorpay signature or re-reading the Cashfree order.
 */
export function usePaymentInitiation() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initiationError, setInitiationError] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const inFlightRef = useRef(false);

  /**
   * @param {Object} params
   * @param {string} params.bookingId
   * @param {string} params.pnr
   * @param {number} params.amount
   * @param {string} [params.currency='INR']
   * @param {string} [params.provider='RAZORPAY']
   * @param {string} [params.paymentMethod]
   * @param {string} [params.customerName]
   * @param {string} [params.customerEmail]
   * @param {string} [params.customerPhone]
   * @param {boolean} [params.rotateIdempotencyKey] - Force a new key (used when retrying after a
   *   terminal failure, so a replayed response is not returned).
   * @param {(session: object) => void} [onCheckoutInitiated]
   * @param {(result: object) => void} [onCheckoutCompleted] - Client finished; verify on the backend.
   * @param {(err: object) => void} [onCheckoutFailed]
   */
  const startPayment = useCallback(
    async (params, { onCheckoutInitiated, onCheckoutCompleted, onCheckoutFailed } = {}) => {
      // Guard against accidental double-clicks/duplicate submissions.
      if (inFlightRef.current) {
        return { success: false, isDuplicate: true };
      }

      inFlightRef.current = true;
      setIsSubmitting(true);
      setInitiationError(null);

      const bookingId = params.bookingId;
      const idempotencyKey = params.rotateIdempotencyKey
        ? IdempotencyManager.rotateKey(bookingId)
        : IdempotencyManager.getOrCreateKey(bookingId);

      try {
        // 1. Create the real provider order/session on the backend.
        const sessionResponse = await paymentService.initiatePayment(
          {
            bookingId: params.bookingId,
            pnr: params.pnr,
            amount: Number(params.amount),
            currency: params.currency || 'INR',
            paymentGateway: params.provider || PaymentProviderType.RAZORPAY,
            paymentMethod: params.paymentMethod,
            customerName: params.customerName,
            customerEmail: params.customerEmail,
            customerPhone: params.customerPhone,
            idempotencyKey
          },
          idempotencyKey
        );

        const session = sessionResponse?.data || sessionResponse;

        if (!session?.paymentId || !session?.gatewayOrderId) {
          throw Object.assign(
            new Error('The payment gateway did not return a valid order reference.'),
            { code: 'PROVIDER_REQUEST_FAILED' }
          );
        }

        setActiveSession(session);
        if (onCheckoutInitiated) {
          onCheckoutInitiated(session);
        }

        // 2. Open the provider's own checkout with backend-issued values. The window the backend
        //    just issued travels with the session so the countdown on screen matches the deadline
        //    the server enforces.
        const provider = String(session.paymentGateway || params.provider || '').toUpperCase();
        const adapter = provider === PaymentProviderType.CASHFREE ? cashfreeAdapter : razorpayAdapter;

        const checkoutResult = await adapter.openCheckout({
          paymentId: session.paymentId,
          gatewayOrderId: session.gatewayOrderId,
          keyId: session.keyId,
          paymentSessionId: session.paymentSessionId,
          checkoutMode: session.checkoutMode,
          amount: session.amount || params.amount,
          currency: session.currency || 'INR',
          pnr: session.pnr || params.pnr,
          bookingId: session.bookingId || params.bookingId,
          customerName: params.customerName,
          customerEmail: params.customerEmail,
          customerPhone: params.customerPhone,
          paymentMethod: params.paymentMethod,
          // Server-issued deadline for this payment (5 minutes). Null when an older backend
          // instance did not send one, in which case the UI falls back to its own default.
          paymentWindowSeconds: session.paymentWindowSeconds ?? null,
          expiresAt: session.expiresAt ?? null
        });

        // 3. Route the outcome. Nothing is confirmed until the backend verifies it.
        if (checkoutResult.status === 'COMPLETED') {
          if (onCheckoutCompleted) {
            onCheckoutCompleted({ session, checkoutResult });
          }
          return { success: true, session, checkoutResult };
        }

        if (checkoutResult.status === 'CANCELLED') {
          const cancelErr = mapPaymentError({
            code: 'USER_CANCELLED',
            message: checkoutResult.error?.message || 'You closed the payment window.'
          });
          setInitiationError(cancelErr);
          if (onCheckoutFailed) {
            onCheckoutFailed(cancelErr);
          }
          return { success: false, isCancelled: true, error: cancelErr };
        }

        const failErr = mapPaymentError({
          code: 'PROVIDER_REQUEST_FAILED',
          message: checkoutResult.error?.message
        });
        setInitiationError(failErr);
        if (onCheckoutFailed) {
          onCheckoutFailed(failErr);
        }
        return { success: false, error: failErr };
      } catch (err) {
        console.error('[usePaymentInitiation] Payment initiation error:', err);
        const mapped = mapPaymentError(err);
        setInitiationError(mapped);
        if (onCheckoutFailed) {
          onCheckoutFailed(mapped);
        }
        return { success: false, error: mapped };
      } finally {
        inFlightRef.current = false;
        setIsSubmitting(false);
      }
    },
    []
  );

  const resetInitiation = useCallback(() => {
    inFlightRef.current = false;
    setIsSubmitting(false);
    setInitiationError(null);
    setActiveSession(null);
  }, []);

  return {
    startPayment,
    isSubmitting,
    initiationError,
    activeSession,
    resetInitiation
  };
}
