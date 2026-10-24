import { CheckoutProvider } from './CheckoutProvider.js';
import { loadScript } from './sdkLoader.js';

const RAZORPAY_SDK_URL = 'https://checkout.razorpay.com/v1/checkout.js';

/**
 * Razorpay Checkout adapter.
 *
 * The order id and public key id both come from the backend (`POST /api/v1/payments`); the browser
 * never invents them. A `COMPLETED` result means only that Razorpay finished the interaction — the
 * backend still verifies the signature and captures the payment.
 */
export class RazorpayAdapter extends CheckoutProvider {
  constructor() {
    super();
    this.activeInstance = null;
  }

  async load() {
    if (typeof window !== 'undefined' && typeof window.Razorpay === 'function') {
      return;
    }
    await loadScript(RAZORPAY_SDK_URL, { id: 'razorpay-checkout-js', timeoutMs: 12000 });
    if (typeof window.Razorpay !== 'function') {
      throw new Error('Razorpay Checkout SDK loaded but window.Razorpay is unavailable');
    }
  }

  /**
   * Opens Razorpay Checkout.
   *
   * @param {object} session
   * @param {string} session.keyId - Razorpay public key id issued by the backend
   * @param {string} session.gatewayOrderId - Razorpay order id created by the backend
   * @param {number} session.amount
   * @param {string} session.currency
   * @returns {Promise<{status: 'COMPLETED'|'CANCELLED'|'FAILED', gatewayPaymentId?: string,
   *   gatewayOrderId?: string, gatewaySignature?: string, error?: Error}>}
   */
  async openCheckout(session) {
    await this.load();

    const keyId = session.keyId || session.key;
    const orderId = session.gatewayOrderId;

    // Without a real order id there is nothing legitimate to pay against. Failing here is what
    // prevents the old "pretend it succeeded" path.
    if (!keyId) {
      return { status: 'FAILED', error: new Error('Missing Razorpay key id in payment session') };
    }
    if (!orderId) {
      return { status: 'FAILED', error: new Error('Missing Razorpay order id in payment session') };
    }

    return new Promise((resolve) => {
      let settled = false;
      const settle = (result) => {
        if (settled) return;
        settled = true;
        this.activeInstance = null;
        resolve(result);
      };

      const options = {
        key: keyId,
        order_id: orderId,
        amount: Math.round(Number(session.amount || 0) * 100), // paise
        currency: session.currency || 'INR',
        name: 'RailConnect',
        description: session.pnr ? `Booking PNR: ${session.pnr}` : 'Railway Ticket',
        prefill: {
          name: session.customerName || '',
          email: session.customerEmail || '',
          contact: session.customerPhone || ''
        },
        notes: {
          pnr: session.pnr || '',
          bookingId: session.bookingId || ''
        },
        theme: {
          color: '#2563EB',
          backdrop_color: 'rgba(15, 23, 42, 0.85)'
        },
        handler: (response) => {
          settle({
            status: 'COMPLETED',
            gatewayPaymentId: response.razorpay_payment_id,
            gatewayOrderId: response.razorpay_order_id || orderId,
            gatewaySignature: response.razorpay_signature
          });
        },
        modal: {
          ondismiss: () => {
            // A dismissal is a cancellation, never a success.
            settle({
              status: 'CANCELLED',
              error: new Error('Payment window closed before completion')
            });
          },
          escape: true,
          backdropclose: false,
          // Keep Razorpay inside its own overlay on this page. Without an explicit handler the
          // SDK can fall back to a full-page navigation for some instruments (and always does
          // when a redirect URL is configured), which loses the checkout state and makes the
          // payment look like it restarted. `confirm_close` discourages an accidental tap-out
          // mid-payment.
          confirm_close: true,
          animation: true
        },
        // Deliberately no `callback_url` / `redirect: true`: the checkout must resolve in the
        // modal and hand the signed result back to `handler`, so the browser never leaves the app.
        retry: {
          enabled: true,
          max_count: 3
        }
      };

      try {
        this.activeInstance = new window.Razorpay(options);

        this.activeInstance.on('payment.failed', (failRes) => {
          const err = failRes?.error || {};
          settle({
            status: 'FAILED',
            gatewayPaymentId: err?.metadata?.payment_id,
            gatewayOrderId: err?.metadata?.order_id || orderId,
            error: new Error(err.description || 'Payment was declined by the bank')
          });
        });

        this.activeInstance.open();
      } catch (err) {
        settle({ status: 'FAILED', error: err });
      }
    });
  }

  cleanup() {
    if (this.activeInstance && typeof this.activeInstance.close === 'function') {
      try {
        this.activeInstance.close();
      } catch {
        // Nothing useful to do if the SDK refuses to close.
      }
      this.activeInstance = null;
    }
  }
}

export const razorpayAdapter = new RazorpayAdapter();
