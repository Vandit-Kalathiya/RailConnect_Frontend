import { CheckoutProvider } from './CheckoutProvider.js';
import { loadScript } from './sdkLoader.js';

const CASHFREE_SDK_URL = 'https://sdk.cashfree.com/js/v3/cashfree.js';

/**
 * Cashfree Checkout adapter.
 *
 * Cashfree collects the instrument itself and returns only a payment reference. There is no
 * client-side signature in Cashfree's model, so a `COMPLETED` result here is explicitly *not*
 * proof of payment: the backend re-reads the order from Cashfree before confirming anything.
 */
export class CashfreeAdapter extends CheckoutProvider {
  constructor() {
    super();
    this.cashfreeInstance = null;
  }

  async load() {
    if (typeof window !== 'undefined' && typeof window.Cashfree === 'function') {
      return;
    }
    await loadScript(CASHFREE_SDK_URL, { id: 'cashfree-sdk-js', timeoutMs: 12000 });
    if (typeof window.Cashfree !== 'function') {
      throw new Error('Cashfree SDK loaded but window.Cashfree is unavailable');
    }
  }

  /**
   * Opens Cashfree Checkout.
   *
   * @param {object} session
   * @param {string} session.paymentSessionId - payment_session_id issued by the backend
   * @param {'sandbox'|'production'} [session.checkoutMode]
   * @returns {Promise<{status: 'COMPLETED'|'CANCELLED'|'FAILED', gatewayPaymentId?: string,
   *   gatewayOrderId?: string, error?: Error}>}
   */
  async openCheckout(session) {
    await this.load();

    const paymentSessionId = session.paymentSessionId;
    const mode = session.checkoutMode === 'production' ? 'production' : 'sandbox';

    // A real session id from the backend is mandatory; without it there is nothing to open.
    if (!paymentSessionId) {
      return { status: 'FAILED', error: new Error('Missing Cashfree payment session id') };
    }

    try {
      this.cashfreeInstance = window.Cashfree({ mode });

      // `redirectTarget: '_modal'` keeps the whole flow in an overlay on this page instead of
      // replacing it. Without an explicit target Cashfree can navigate the top-level window,
      // which loses the checkout state and looks like the gateway "opened a whole page".
      const result = await this.cashfreeInstance.checkout({
        paymentSessionId,
        redirectTarget: '_modal'
      });

      // Cashfree resolves with `{ error }` for a failure and with `{ paymentDetails }` for a
      // success. A resolved promise with neither (for example when the customer simply closed
      // the overlay) is an abandonment, not a success — treating it as COMPLETED previously sent
      // an unpaid booking down the confirmation path and produced a spurious error on the next
      // attempt.
      if (result?.error) {
        const err = result.error;
        const code = String(err.code || '').toUpperCase();
        const message = String(err.message || '');

        // Cashfree reports an abandoned checkout as USER_DROPPED.
        if (code === 'USER_DROPPED' || /drop|dismiss|cancel|clos/i.test(message)) {
          return {
            status: 'CANCELLED',
            error: new Error(message || 'Payment window closed before completion')
          };
        }
        return {
          status: 'FAILED',
          error: new Error(message || 'Cashfree transaction failed')
        };
      }

      const paymentDetails = result?.paymentDetails;
      const orderId = result?.order?.order_id;

      if (!paymentDetails && !orderId) {
        // Nothing to verify against: the customer closed the overlay before paying.
        return {
          status: 'CANCELLED',
          error: new Error('Payment window closed before completion')
        };
      }

      // Success is claimed only on an explicit order/payment reference. The backend still
      // confirms against Cashfree before the booking is treated as paid.
      return {
        status: 'COMPLETED',
        gatewayOrderId: orderId || paymentSessionId,
        gatewayPaymentId: paymentDetails?.cf_payment_id
          || paymentDetails?.paymentMessage
          || null
      };
    } catch (err) {
      // A thrown error from the SDK is a genuine failure (SDK load, network), not a dismissal.
      return { status: 'FAILED', error: err };
    } finally {
      this.cashfreeInstance = null;
    }
  }

  cleanup() {
    this.cashfreeInstance = null;
  }
}

export const cashfreeAdapter = new CashfreeAdapter();
