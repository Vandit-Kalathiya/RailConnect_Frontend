/**
 * Abstract Payment Provider Checkout Adapter Contract
 * All provider-specific SDK logic (Razorpay Checkout, Cashfree SDK) must implement this interface.
 * Provider-specific types must remain fully encapsulated within their respective adapters.
 */

export class CheckoutProvider {
  /**
   * Loads the provider's official browser SDK asynchronously.
   * Must reject if script cannot load within the specified timeout.
   * @returns {Promise<void>}
   */
  async load() {
    throw new Error('CheckoutProvider.load() must be implemented by concrete adapter');
  }

  /**
   * Opens the provider-hosted payment modal or interface.
   * Resolves with a normalized client result when user interaction finishes.
   *
   * IMPORTANT:
   * A 'COMPLETED' client result DOES NOT imply final financial confirmation.
   * It only signals that the browser interaction finished and backend verification must be executed.
   *
   * @param {Object} session
   * @param {string} session.paymentId - RailConnect internal payment ID
   * @param {string} session.gatewayOrderId - Provider order/session reference
   * @param {number} session.amount - Total in INR
   * @param {string} session.currency - e.g. 'INR'
   * @param {string} [session.pnr] - 10-digit railway PNR
   * @param {string} [session.customerName]
   * @param {string} [session.customerEmail]
   * @param {string} [session.customerPhone]
   * @param {string} [session.paymentMethod]
   * @returns {Promise<CheckoutClientResult>}
   */
  async openCheckout() {
    throw new Error('CheckoutProvider.openCheckout() must be implemented by concrete adapter');
  }

  /**
   * Cleans up any attached listeners, DOM frames, or popups if unmounted prematurely.
   */
  cleanup() {}
}

/**
 * @typedef {Object} CheckoutClientResult
 * @property {'COMPLETED'|'CANCELLED'|'FAILED'} status
 * @property {string} [gatewayPaymentId]
 * @property {string} [gatewayOrderId]
 * @property {string} [gatewaySignature]
 * @property {Error|object} [error]
 */
