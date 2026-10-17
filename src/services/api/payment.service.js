/**
 * 5. Payment, Refund & Gateway Service (/api/v1/payments)
 * Fully aligned with Spring Boot PaymentOrchestrationService & PaymentController contracts.
 */

import { apiClient, executeRequest, generateUUID } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

export const paymentService = {
  /**
   * 5.1 Initiate Payment Order with Mandatory Idempotency
   * @param {{
   *   bookingId: string,
   *   pnr: string,
   *   amount: number,
   *   currency?: string,
   *   paymentGateway: 'RAZORPAY' | 'CASHFREE',
   *   idempotencyKey?: string
   * }} payload
   * @param {string} [idempotencyKey]
   */
  async initiatePayment(payload, idempotencyKey) {
    const finalIdemKey = idempotencyKey || payload.idempotencyKey || `idem_${generateUUID()}`;

    const body = {
      bookingId: payload.bookingId,
      pnr: payload.pnr,
      amount: payload.amount,
      currency: payload.currency || 'INR',
      paymentGateway: payload.paymentGateway || 'RAZORPAY',
      idempotencyKey: finalIdemKey
    };

    return executeRequest(() =>
      apiClient.post(API_ENDPOINTS.PAYMENTS.CREATE, body, {
        headers: {
          'Idempotency-Key': finalIdemKey
        }
      })
    );
  },

  /**
   * 5.2 Verify Gateway Signature and Confirm Capture
   * @param {{
   *   paymentId: string,
   *   gatewayPaymentId: string,
   *   gatewaySignature?: string
   * }} payload
   */
  async verifyPayment(payload) {
    return executeRequest(() =>
      apiClient.post(API_ENDPOINTS.PAYMENTS.VERIFY, {
        paymentId: payload.paymentId,
        gatewayPaymentId: payload.gatewayPaymentId,
        gatewaySignature: payload.gatewaySignature || ''
      })
    );
  },

  /**
   * 5.3 Query Transaction by ID (for reload and status polling)
   * @param {string} paymentId
   */
  async getPaymentById(paymentId) {
    return executeRequest(() =>
      apiClient.get(API_ENDPOINTS.PAYMENTS.GET_BY_ID(paymentId))
    );
  },

  /**
   * 5.4 Query Transactions by Booking ID
   * @param {string} bookingId
   */
  async getPaymentsByBookingId(bookingId) {
    return executeRequest(() =>
      apiClient.get(API_ENDPOINTS.PAYMENTS.GET_BY_BOOKING_ID(bookingId))
    );
  },

  /**
   * 5.5 Query Transactions by Railway PNR
   * @param {string} pnr
   */
  async getPaymentsByPnr(pnr) {
    const cleanPnr = (pnr || '').replace(/[\s-]/g, '');
    return executeRequest(() =>
      apiClient.get(API_ENDPOINTS.PAYMENTS.GET_BY_PNR(cleanPnr))
    );
  },

  /**
   * 5.6 Get Registered Provider Capabilities
   */
  async getProviderCapabilities() {
    return executeRequest(() =>
      apiClient.get(API_ENDPOINTS.PAYMENTS.PROVIDERS)
    );
  },

  /**
   * 5.7 Process Refund Request
   * @param {{
   *   paymentId: string,
   *   pnr: string,
   *   amount: number,
   *   reason?: string,
   *   idempotencyKey?: string
   * }} payload
   */
  async processRefund(payload) {
    const finalIdemKey = payload.idempotencyKey || `idem_rfd_${generateUUID()}`;

    return executeRequest(() =>
      apiClient.post(
        API_ENDPOINTS.PAYMENTS.REFUND,
        {
          paymentId: payload.paymentId,
          pnr: payload.pnr,
          amount: payload.amount,
          reason: payload.reason || 'Ticket Cancellation Refund'
        },
        {
          headers: {
            'Idempotency-Key': finalIdemKey
          }
        }
      )
    );
  },

  /**
   * 5.8 Get Refunds for a Payment Transaction
   * @param {string} paymentId
   */
  async getRefundsByPaymentId(paymentId) {
    return executeRequest(() =>
      apiClient.get(API_ENDPOINTS.PAYMENTS.GET_REFUNDS_BY_ID(paymentId))
    );
  }
};

export default paymentService;
