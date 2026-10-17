import { useState, useEffect } from 'react';
import { paymentService } from '../../../services/api/payment.service.js';
import { PaymentProviderType, PaymentMethodType } from '../types/payment.types.js';

const DEFAULT_CAPABILITIES = [
  {
    providerType: PaymentProviderType.RAZORPAY,
    supportedMethods: [PaymentMethodType.UPI, PaymentMethodType.NET_BANKING, PaymentMethodType.CARD, PaymentMethodType.WALLET],
    supportedCurrencies: ['INR'],
    supportsPartialRefund: true,
    supportsInstantRefund: true,
    supportsCapture: true
  },
  {
    providerType: PaymentProviderType.CASHFREE,
    supportedMethods: [PaymentMethodType.CARD, PaymentMethodType.UPI, PaymentMethodType.NETBANKING, PaymentMethodType.WALLET],
    supportedCurrencies: ['INR'],
    supportsPartialRefund: true,
    supportsInstantRefund: true,
    supportsCapture: true
  }
];

export function useProviderCapabilities() {
  const [capabilities, setCapabilities] = useState(DEFAULT_CAPABILITIES);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchCapabilities() {
      setIsLoading(true);
      try {
        const res = await paymentService.getProviderCapabilities();
        if (isMounted && res && Array.isArray(res)) {
          setCapabilities(res);
        }
      } catch (err) {
        if (isMounted) {
          console.warn('[useProviderCapabilities] Failed to fetch backend capabilities, using fallback defaults', err);
          setError(err);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchCapabilities();

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Get all distinct supported payment methods across all active providers.
   */
  const availableMethods = Array.from(
    new Set(
      capabilities.flatMap((c) => c.supportedMethods || [])
    )
  );

  /**
   * Finds suitable providers for a selected payment method.
   * @param {string} method - e.g. 'UPI', 'CARD', 'NET_BANKING'
   * @returns {string[]} Provider types e.g. ['RAZORPAY', 'CASHFREE']
   */
  const getProvidersForMethod = (method) => {
    if (!method) return [];
    const normalized = method === 'NET_BANKING' || method === 'NETBANKING'
      ? ['NET_BANKING', 'NETBANKING']
      : [method];

    return capabilities
      .filter((cap) => (cap.supportedMethods || []).some((m) => normalized.includes(m)))
      .map((cap) => cap.providerType);
  };

  return {
    capabilities,
    isLoading,
    error,
    availableMethods,
    getProvidersForMethod
  };
}
