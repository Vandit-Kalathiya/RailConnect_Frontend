import { useState, useCallback, useRef } from 'react';
import { paymentService } from '../../../services/api/payment.service.js';
import { IdempotencyManager } from '../utils/idempotency.js';
import { PaymentProviderType } from '../types/payment.types.js';
import { razorpayAdapter } from '../providers/razorpayAdapter.js';
import { cashfreeAdapter } from '../providers/cashfreeAdapter.js';
import { mapPaymentError } from '../utils/paymentErrorMapper.js';

export function usePaymentInitiation() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initiationError, setInitiationError] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const inFlightRef = useRef(false);

  /**
   * Initiates payment with the backend and opens the provider checkout modal.
   *
   * @param {Object} params
   * @param {string} params.bookingId
   * @param {string} params.pnr
   * @param {number} params.amount
   * @param {string} [params.currency='INR']
   * @param {string} [params.provider='RAZORPAY']
   * @param {string} [params.paymentMethod='UPI']
   * @param {string} [params.customerName]
   * @param {string} [params.customerEmail]
   * @param {string} [params.customerPhone]
   * @param {(session: object) => void} [onCheckoutInitiated] - Called when backend session is created
   * @param {(result: object) => void} [onCheckoutCompleted] - Called when client modal finishes (proceed to verify)
   * @param {(err: object) => void} [onCheckoutFailed] - Called on client cancellation or failure
   */
  const startPayment = useCallback(
    async (params, { onCheckoutInitiated, onCheckoutCompleted, onCheckoutFailed } = {}) => {
      // Guard against accidental double-clicks/duplicate submissions
      if (inFlightRef.current || isSubmitting) {
        console.warn('[usePaymentInitiation] Payment initiation already in flight; ignoring redundant invocation');
        return;
      }

      inFlightRef.current = true;
      setIsSubmitting(true);
      setInitiationError(null);

      const bookingId = params.bookingId;
      // Stable idempotency key for this logical attempt
      const idempotencyKey = IdempotencyManager.getOrCreateKey(bookingId);

      try {
        // 1. Initiate payment session on backend
        const initiationPayload = {
          bookingId: params.bookingId,
          pnr: params.pnr,
          amount: Number(params.amount),
          currency: params.currency || 'INR',
          paymentGateway: params.provider || PaymentProviderType.RAZORPAY,
          idempotencyKey
        };

        const sessionResponse = await paymentService.initiatePayment(initiationPayload, idempotencyKey);
        const session = sessionResponse?.data || sessionResponse;

        setActiveSession(session);
        if (onCheckoutInitiated) {
          onCheckoutInitiated(session);
        }

        // 2. Select appropriate provider adapter
        const provider = (session.paymentGateway || params.provider || '').toUpperCase();
        const adapter = provider === PaymentProviderType.CASHFREE ? cashfreeAdapter : razorpayAdapter;

        // 3. Open provider-hosted checkout window
        const checkoutResult = await adapter.openCheckout({
          paymentId: session.paymentId,
          gatewayOrderId: session.gatewayOrderId,
          keyId: session.keyId || session.key,
          amount: session.amount || params.amount,
          currency: session.currency || 'INR',
          pnr: session.pnr || params.pnr,
          customerName: params.customerName,
          customerEmail: params.customerEmail,
          customerPhone: params.customerPhone,
          paymentMethod: params.paymentMethod,
          paymentDetails: params.paymentDetails,
          isTestMode: params.isTestMode !== undefined ? params.isTestMode : true
        });

        // 4. Handle client checkout outcome
        if (checkoutResult.status === 'COMPLETED') {
          if (onCheckoutCompleted) {
            onCheckoutCompleted({
              session,
              checkoutResult
            });
          }
          return { success: true, session, checkoutResult };
        } else if (checkoutResult.status === 'CANCELLED') {
          const cancelErr = mapPaymentError({ code: 'USER_CANCELLED', message: 'User closed payment window' });
          setInitiationError(cancelErr);
          if (onCheckoutFailed) {
            onCheckoutFailed(cancelErr);
          }
          return { success: false, isCancelled: true, error: cancelErr };
        } else {
          const failErr = mapPaymentError(checkoutResult.error || { code: 'PROVIDER_REQUEST_FAILED' });
          setInitiationError(failErr);
          if (onCheckoutFailed) {
            onCheckoutFailed(failErr);
          }
          return { success: false, error: failErr };
        }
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
    [isSubmitting]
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
