import { useState, useEffect, useCallback, useRef } from 'react';
import { paymentService } from '../../../services/api/payment.service.js';
import { PaymentStatus } from '../types/payment.types.js';
import { getPaymentUiState } from '../utils/paymentStatusMapper.js';
import { wsService } from '../../../services/websocket/stompClient.js';

const POLLING_INTERVALS = [0, 1000, 2000, 3000, 5000, 5000, 5000, 5000, 5000, 5000]; // Max ~36s bounded polling

export function usePaymentStatus(paymentId, options = {}) {
  const {
    autoStart = true,
    verificationPayload = null,
    onSuccess = null,
    onFailure = null
  } = options;

  const [paymentData, setPaymentData] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const [isTimeout, setIsTimeout] = useState(false);
  const [error, setError] = useState(null);
  const [pollCount, setPollCount] = useState(0);

  const isMountedRef = useRef(true);
  const pollTimerRef = useRef(null);
  const pollIndexRef = useRef(0);
  const hasVerifiedRef = useRef(false);
  const startedPaymentIdRef = useRef(null);

  // Store callbacks and verification payload in refs to avoid recreating startPolling on every render
  const onSuccessRef = useRef(onSuccess);
  const onFailureRef = useRef(onFailure);
  const verificationPayloadRef = useRef(verificationPayload);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onFailureRef.current = onFailure;
    verificationPayloadRef.current = verificationPayload;
  }, [onSuccess, onFailure, verificationPayload]);

  const cleanupTimer = () => {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  /**
   * Fetches latest authoritative status from backend.
   */
  const checkStatusOnce = useCallback(async () => {
    if (!paymentId) return null;

    try {
      const res = await paymentService.getPaymentById(paymentId);
      const data = res?.data || res;
      if (isMountedRef.current) {
        setPaymentData(data);
        setError(null);
      }
      return data;
    } catch (err) {
      if (isMountedRef.current) {
        console.warn(`[usePaymentStatus] Status check failed for ${paymentId}:`, err);
        setError(err);
      }
      return null;
    }
  }, [paymentId]);

  /**
   * Orchestrates verification signature call followed by bounded polling.
   */
  const startPolling = useCallback(async (isManualRecheck = false) => {
    if (!paymentId) return;

    cleanupTimer();
    pollIndexRef.current = 0;
    setIsPolling(true);
    setIsTimeout(false);
    setError(null);

    // Step 1: Ask the backend to verify with the provider. For Razorpay this checks the checkout
    // signature; for Cashfree (which has no client signature) the backend re-reads the order.
    // Either way, only the backend can promote the transaction to CAPTURED.
    const payload = verificationPayloadRef.current;
    if (payload && (!hasVerifiedRef.current || isManualRecheck)) {
      hasVerifiedRef.current = true;
      try {
        const verifyRes = await paymentService.verifyPayment({
          paymentId,
          gatewayPaymentId: payload.gatewayPaymentId || undefined,
          gatewaySignature: payload.gatewaySignature || undefined
        });
        const verifyData = verifyRes?.data || verifyRes;
        if (isMountedRef.current && verifyData) {
          setPaymentData(verifyData);
          if (verifyData.status === PaymentStatus.CAPTURED) {
            setIsPolling(false);
            if (onSuccessRef.current) onSuccessRef.current(verifyData);
            return;
          }
        }
      } catch (verifyErr) {
        // A rejected verification is authoritative: the payment was not confirmed. Surface it
        // rather than silently retrying as though the outcome were merely unknown.
        const isDefinitiveRejection =
          verifyErr?.status === 400 || verifyErr?.statusCode === 400;

        if (isDefinitiveRejection) {
          console.warn('[usePaymentStatus] Backend rejected payment verification', verifyErr);
          if (isMountedRef.current) {
            setIsPolling(false);
            setError(verifyErr);
            if (onFailureRef.current) onFailureRef.current({ status: PaymentStatus.FAILED });
          }
          return;
        }

        console.warn(
          '[usePaymentStatus] Verification inconclusive; falling back to bounded polling',
          verifyErr
        );
      }
    }

    // Step 2: Bounded polling schedule
    const executeNextPoll = async () => {
      if (!isMountedRef.current) return;

      const currentIdx = pollIndexRef.current;
      setPollCount(currentIdx + 1);

      const latest = await checkStatusOnce();
      const status = latest?.status;

      // Terminal success check: CAPTURED is authoritatively confirmed
      if (status === PaymentStatus.CAPTURED) {
        if (isMountedRef.current) {
          setIsPolling(false);
          if (onSuccessRef.current) onSuccessRef.current(latest);
        }
        return;
      }

      // Terminal failure check
      if (status === PaymentStatus.FAILED || status === PaymentStatus.EXPIRED) {
        if (isMountedRef.current) {
          setIsPolling(false);
          if (onFailureRef.current) onFailureRef.current(latest);
        }
        return;
      }

      // Check if polling interval schedule has exhausted
      if (currentIdx >= POLLING_INTERVALS.length - 1) {
        if (isMountedRef.current) {
          setIsPolling(false);
          setIsTimeout(true);
        }
        return;
      }

      // Schedule next poll interval
      pollIndexRef.current = currentIdx + 1;
      const delay = POLLING_INTERVALS[pollIndexRef.current];
      pollTimerRef.current = setTimeout(executeNextPoll, delay);
    };

    const initialDelay = POLLING_INTERVALS[0];
    if (initialDelay === 0) {
      executeNextPoll();
    } else {
      pollTimerRef.current = setTimeout(executeNextPoll, initialDelay);
    }
  }, [paymentId, checkStatusOnce]);

  // STOMP WebSocket push subscription for instant notification
  useEffect(() => {
    if (!paymentId) return;

    let sub = null;
    try {
      sub = wsService.subscribe('/user/queue/payments', (event) => {
        if (!isMountedRef.current) return;
        const incoming = event?.data || event;
        if (incoming?.id === paymentId || incoming?.transactionId === paymentId) {
          console.debug('[usePaymentStatus] Real-time STOMP payment update received:', incoming);
          setPaymentData((prev) => ({ ...prev, ...incoming }));
          if (incoming.status === PaymentStatus.CAPTURED) {
            cleanupTimer();
            setIsPolling(false);
            if (onSuccessRef.current) onSuccessRef.current(incoming);
          }
        }
      });
    } catch (wsErr) {
      console.warn('[usePaymentStatus] STOMP subscription unavailable:', wsErr);
    }

    return () => {
      if (sub && typeof sub.unsubscribe === 'function') {
        try {
          sub.unsubscribe();
        } catch {
          // Ignore
        }
      }
    };
  }, [paymentId]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cleanupTimer();
    };
  }, []);

  useEffect(() => {
    if (autoStart && paymentId && startedPaymentIdRef.current !== paymentId) {
      startedPaymentIdRef.current = paymentId;
      startPolling();
    }
  }, [autoStart, paymentId, startPolling]);

  const rawStatus = paymentData?.status || null;
  const uiState = getPaymentUiState(rawStatus, { isPollingTimeout: isTimeout });

  return {
    paymentData,
    rawStatus,
    uiState,
    isPolling,
    isTimeout,
    pollCount,
    error,
    recheckStatus: startPolling
  };
}
