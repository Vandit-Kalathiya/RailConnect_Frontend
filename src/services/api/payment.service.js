/**
 * 5. Payment, Refund & Gateway Service (/api/v1/payments)
 */

import { apiClient, executeRequest, generateUUID } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { mockFallback } from '../http/mockFallback.js';

export const paymentService = {
  /**
   * 5.1 Initiate Payment Order
   * @param {{
   *   bookingId: string,
   *   pnr: string,
   *   amount: number,
   *   currency?: string,
   *   paymentGateway?: 'RAZORPAY' | 'STRIPE' | 'MOCK',
   *   idempotencyKey?: string
   * }} payload
   */
  async initiatePayment(payload) {
    const body = {
      bookingId: payload.bookingId,
      pnr: payload.pnr,
      amount: payload.amount,
      currency: payload.currency || 'INR',
      paymentGateway: payload.paymentGateway || 'RAZORPAY',
      idempotencyKey: payload.idempotencyKey || `idem_${generateUUID()}`
    };

    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.PAYMENTS.INITIATE, body),
      () => mockFallback.initiatePayment(body)
    );
  },

  /**
   * 5.2 Verify Payment & Gateway Signature
   * @param {{
   *   paymentId: string,
   *   gatewayPaymentId: string,
   *   gatewaySignature?: string
   * }} payload
   */
  async verifyPayment(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.PAYMENTS.VERIFY, payload),
      () => mockFallback.verifyPayment(payload)
    );
  },

  /**
   * 5.3 Process Refund Request
   * @param {{
   *   paymentId: string,
   *   amount: number,
   *   reason?: string
   * }} payload
   */
  async processRefund(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.PAYMENTS.REFUND, payload),
      () => mockFallback.processRefund(payload)
    );
  }
};

export default paymentService;
