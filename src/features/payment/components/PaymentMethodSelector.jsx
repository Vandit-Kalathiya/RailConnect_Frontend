import { PaymentMethodType } from '../types/payment.types.js';
import {
  QrCode,
  CreditCard,
  Building2,
  Wallet,
  ShieldCheck
} from 'lucide-react';

const METHOD_CONFIG = [
  {
    type: PaymentMethodType.UPI,
    label: 'UPI (Instant & Zero Fee)',
    description: 'Google Pay, PhonePe, Paytm, BHIM & any UPI app',
    badge: 'Most Popular',
    badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: QrCode,
    hint: 'You will approve the collect request in your UPI app.'
  },
  {
    type: PaymentMethodType.CARD,
    label: 'Credit & Debit Cards',
    description: 'Visa, MasterCard, RuPay, Diners Club & Corporate Cards',
    badge: 'Secure 3D',
    badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    icon: CreditCard,
    hint: 'Card details are entered on the bank’s secure 3D Secure page.'
  },
  {
    type: PaymentMethodType.NET_BANKING,
    label: 'Net Banking',
    description: 'SBI, HDFC, ICICI, Axis, Kotak, PNB & 50+ Indian Banks',
    badge: null,
    icon: Building2,
    hint: 'You will pick your bank and log in on its own page.'
  },
  {
    type: PaymentMethodType.WALLET,
    label: 'Wallets & Cash Cards',
    description: 'Paytm Wallet, Amazon Pay, Mobikwik & Freecharge',
    badge: null,
    icon: Wallet,
    hint: 'You will confirm the debit in your wallet app.'
  }
];

/**
 * Lets the passenger express a preference for how they intend to pay.
 *
 * This component deliberately collects no card numbers, expiry dates, CVVs, UPI VPAs or bank
 * credentials. Instrument details are entered directly on the payment gateway's own PCI-DSS
 * compliant page, which keeps RailConnect out of cardholder-data scope.
 */
export function PaymentMethodSelector({
  selectedMethod,
  onSelectMethod,
  disabled = false,
  availableMethods = []
}) {
  return (
    <div className="space-y-4" role="radiogroup" aria-label="Select Payment Method">
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span>Choose Payment Method</span>
        </label>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Encrypted &amp; PCI-DSS Compliant
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {METHOD_CONFIG.map((item) => {
          const isSelected = selectedMethod === item.type;
          const Icon = item.icon;
          const isAvailable = availableMethods.length === 0
            || availableMethods.includes(item.type)
            || (item.type === PaymentMethodType.NET_BANKING
                && availableMethods.includes(PaymentMethodType.NETBANKING));

          if (!isAvailable) return null;

          return (
            <div
              key={item.type}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isSelected
                  ? 'bg-blue-50/50 dark:bg-blue-950/30 border-blue-600 dark:border-blue-500 ring-1 ring-blue-600/50 dark:ring-blue-500/50 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={() => onSelectMethod(item.type)}
                className={`w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
                  disabled ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeClass}`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--primary)]'
                      : 'border-[var(--border-strong)] bg-transparent'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-[var(--primary-foreground)]" />}
                </div>
              </button>

              {/* Informational note: where the actual instrument details are entered. */}
              {isSelected && (
                <div className="px-4 pb-4 pt-1 border-t border-blue-100 dark:border-blue-900/60 mt-1">
                  <div className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-900/60 rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-800">
                    <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{item.hint}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
