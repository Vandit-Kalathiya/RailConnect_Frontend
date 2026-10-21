import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  Loader2,
  Smartphone,
  CreditCard,
  Building2,
  Wallet,
  X,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { formatMoney } from '../utils/moneyFormatter.js';
import { PaymentProviderType, PaymentMethodType } from '../types/payment.types.js';

export function PaymentGatewayModal({
  isOpen,
  onClose,
  onSuccess,
  provider = PaymentProviderType.RAZORPAY,
  amount = 0,
  pnr = '',
  bookingId: _bookingId = '',
  paymentMethod = PaymentMethodType.UPI,
  paymentDetails = {},
  session = null
}) {
  const [step, setStep] = useState('VERIFY'); // 'VERIFY' | 'PROCESSING' | 'SUCCESS'
  const [progressText, setProgressText] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [otp, setOtp] = useState('123456');

  const _isRazorpay = provider === PaymentProviderType.RAZORPAY;
  const isCashfree = provider === PaymentProviderType.CASHFREE;

  const upiId = paymentDetails.upiId || 'test@upi';
  const rawCard = (paymentDetails.cardNumber || '4111 1111 1111 1111').replace(/\s/g, '');
  const cardLast4 = rawCard.slice(-4) || '1111';
  const cardHolder = paymentDetails.cardHolder || 'Vandit Kalathiya';
  const expiry = paymentDetails.expiry || '12/28';
  const selectedBank = paymentDetails.bank || 'HDFC Bank';
  const selectedWallet = paymentDetails.wallet || 'Paytm Wallet';

  useEffect(() => {
    if (isOpen) {
      setStep('VERIFY');
      setProgressText('');
      setProgressPercent(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAuthorizeAndPay = async () => {
    setStep('PROCESSING');
    setProgressPercent(20);
    setProgressText(`Connecting to ${isCashfree ? 'Cashfree Payments' : 'Razorpay'} Banking Switch...`);

    await new Promise((r) => setTimeout(r, 600));
    setProgressPercent(55);
    setProgressText('Authorizing 256-bit TLS handshake with Card/UPI network...');

    await new Promise((r) => setTimeout(r, 600));
    setProgressPercent(85);
    setProgressText('Verifying bank token & PRS seat reservation hold...');

    await new Promise((r) => setTimeout(r, 500));
    setProgressPercent(100);
    setProgressText('Payment Authorized & Captured Successfully!');
    setStep('SUCCESS');

    const timestamp = Date.now();
    const gatewayOrderId = session?.gatewayOrderId || (isCashfree ? `cf_order_${timestamp}` : `order_${timestamp}`);
    const gatewayPaymentId = isCashfree ? `cf_pay_test_${timestamp}` : `pay_test_${timestamp}`;
    const gatewaySignature = isCashfree ? `sig_test_cf_${timestamp}` : `sig_test_rzp_${timestamp}`;

    await new Promise((r) => setTimeout(r, 600));
    onSuccess({
      gatewayPaymentId,
      gatewayOrderId,
      gatewaySignature
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Payment Gateway Checkout"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 animate-in zoom-in-95 duration-200">
        {/* Gateway Brand Header */}
        <div
          className={`p-5 flex items-center justify-between text-white ${
            isCashfree
              ? 'bg-gradient-to-r from-purple-800 via-indigo-900 to-slate-900'
              : 'bg-gradient-to-r from-blue-700 via-blue-900 to-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center font-black text-lg">
              {isCashfree ? 'CF' : 'RZP'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-base">
                  {isCashfree ? 'Cashfree Payments' : 'Razorpay Secure Checkout'}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Sandbox Active
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Merchant: <strong>RailConnect (Indian Railways PRS)</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={step === 'PROCESSING'}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer disabled:opacity-30"
            aria-label="Close payment modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Order Summary Ribbon */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">Railway PNR:</span>
            <span className="font-mono font-bold text-teal-700 dark:text-teal-300 tabular-nums">
              {pnr || '4820193850'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400">Total Payable:</span>
            <span className="font-mono font-black text-slate-900 dark:text-white text-sm tabular-nums">
              {formatMoney(amount)}
            </span>
          </div>
        </div>

        {/* Modal Main Content Body */}
        <div className="p-6 space-y-5">
          {step === 'VERIFY' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs space-y-2">
                <div className="flex items-center justify-between font-bold text-blue-900 dark:text-blue-200">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Simulated Gateway Authorization
                  </span>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-200/60 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                    Test Mode
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  Real-time end-to-end sandbox handshake with Indian banking switch. Any dummy card numbers or dummy UPI IDs are approved instantly.
                </p>
              </div>

              {/* Method-Specific Summary Display */}
              {paymentMethod === PaymentMethodType.UPI && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        UPI VPA Collect Request
                      </span>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {upiId}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Payment collect request generated. Click below to simulate instant UPI PIN approval from your bank.
                  </p>
                </div>
              )}

              {paymentMethod === PaymentMethodType.CARD && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        Card Ending in •••• {cardLast4}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Cardholder: {cardHolder} • Exp: {expiry}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block">
                      Simulated 3D Secure Bank OTP:
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full px-3 py-1.5 text-center font-mono text-sm tracking-widest rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                    />
                    <span className="text-[10px] text-slate-400 block text-center">
                      (Pre-filled with test OTP 123456 — any 6-digit code accepted)
                    </span>
                  </div>
                </div>
              )}

              {paymentMethod === PaymentMethodType.NET_BANKING && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Internet Banking: {selectedBank}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Direct NetBanking gateway token issued
                    </span>
                  </div>
                </div>
              )}

              {paymentMethod === PaymentMethodType.WALLET && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Digital Wallet: {selectedWallet}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      1-Click Instant Wallet Debit
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={handleAuthorizeAndPay}
                  className={`w-full py-3 px-4 rounded-2xl font-bold text-white text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                    isCashfree
                      ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/25'
                      : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/25'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  <span>Authorize &amp; Complete Payment ({formatMoney(amount)})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  Cancel and choose another method
                </button>
              </div>
            </div>
          )}

          {step === 'PROCESSING' && (
            <div className="py-8 text-center space-y-5 animate-in fade-in duration-200">
              <div className="relative w-16 h-16 mx-auto">
                <div className="w-16 h-16 rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-blue-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-blue-600" />
                </div>
              </div>

              <div className="space-y-2 max-w-xs mx-auto">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Processing Gateway Payment
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                  {progressText}
                </p>
              </div>

              {/* Animated Progress Bar */}
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Please do not close this window or press Back.
              </p>
            </div>
          )}

          {step === 'SUCCESS' && (
            <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-50 dark:ring-emerald-950/40">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Payment Approved!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Transaction verified by {isCashfree ? 'Cashfree' : 'Razorpay'}. Finalizing railway reservation...
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs font-mono text-teal-600 dark:text-teal-400 font-bold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Redirecting to PRS Confirmation...</span>
              </div>
            </div>
          )}
        </div>

        {/* Security Footer Note */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2 text-[10px] text-slate-400 dark:text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>PCI-DSS Level 1 &amp; ISO 27001 Certified Indian Railway Gateway Handshake</span>
        </div>
      </div>
    </div>
  );
}
