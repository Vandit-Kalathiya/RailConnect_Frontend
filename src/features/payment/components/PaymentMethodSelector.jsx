import { PaymentMethodType } from '../types/payment.types.js';
import {
  QrCode,
  CreditCard,
  Building2,
  Wallet
} from 'lucide-react';

const METHOD_CONFIG = [
  {
    type: PaymentMethodType.UPI,
    label: 'UPI (Instant & Zero Fee)',
    description: 'Google Pay, PhonePe, Paytm, BHIM & Any UPI ID',
    badge: 'Most Popular',
    badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: QrCode
  },
  {
    type: PaymentMethodType.CARD,
    label: 'Credit & Debit Cards',
    description: 'Visa, MasterCard, RuPay, Diners Club & Corporate Cards',
    badge: 'Secure 3D',
    badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    icon: CreditCard
  },
  {
    type: PaymentMethodType.NET_BANKING,
    label: 'Net Banking',
    description: 'SBI, HDFC, ICICI, Axis, Kotak, PNB & 50+ Indian Banks',
    badge: null,
    icon: Building2
  },
  {
    type: PaymentMethodType.WALLET,
    label: 'Wallets & Cash Cards',
    description: 'Paytm Wallet, Amazon Pay, Mobikwik & Freecharge',
    badge: null,
    icon: Wallet
  }
];

export function PaymentMethodSelector({
  selectedMethod,
  onSelectMethod,
  disabled = false,
  availableMethods = [],
  paymentDetails = {},
  onUpdatePaymentDetails = () => {}
}) {
  const upiId = paymentDetails.upiId ?? 'test@upi';
  const cardNumber = paymentDetails.cardNumber ?? '4111 1111 1111 1111';
  const cardHolder = paymentDetails.cardHolder ?? 'Vandit Kalathiya';
  const expiry = paymentDetails.expiry ?? '12/28';
  const cvv = paymentDetails.cvv ?? '123';
  const selectedBank = paymentDetails.bank ?? 'HDFC';
  const selectedWallet = paymentDetails.wallet ?? 'PAYTM';

  const updateField = (field, val) => {
    onUpdatePaymentDetails((prev) => ({ ...prev, [field]: val }));
  };

  const testUpiChips = [
    { label: 'test@upi', id: 'test@upi' },
    { label: 'success@okhdfcbank', id: 'success@okhdfcbank' },
    { label: 'railconnect@paytm', id: 'railconnect@paytm' },
    { label: 'user@okicici', id: 'user@okicici' }
  ];

  const testCards = [
    { label: 'Visa Test', number: '4111 1111 1111 1111', exp: '12/28', cvv: '123' },
    { label: 'Mastercard Test', number: '5123 4567 8901 2345', exp: '10/27', cvv: '888' },
    { label: 'RuPay Test', number: '6071 2345 6789 0123', exp: '08/29', cvv: '456' }
  ];

  const banks = [
    { code: 'HDFC', name: 'HDFC Bank' },
    { code: 'SBI', name: 'State Bank of India' },
    { code: 'ICICI', name: 'ICICI Bank' },
    { code: 'AXIS', name: 'Axis Bank' },
    { code: 'KOTAK', name: 'Kotak Mahindra' }
  ];

  const wallets = [
    { code: 'PAYTM', name: 'Paytm Wallet' },
    { code: 'AMAZON', name: 'Amazon Pay' },
    { code: 'PHONEPE', name: 'PhonePe' },
    { code: 'MOBIKWIK', name: 'MobiKwik' }
  ];

  return (
    <div className="space-y-4" role="radiogroup" aria-label="Select Payment Method">
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span>Choose Payment Method</span>
        </label>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Encrypted & PCI-DSS Compliant
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {METHOD_CONFIG.map((item) => {
          const isSelected = selectedMethod === item.type;
          const Icon = item.icon;
          const isAvailable = availableMethods.length === 0 || availableMethods.includes(item.type) ||
            (item.type === PaymentMethodType.NET_BANKING && availableMethods.includes(PaymentMethodType.NETBANKING));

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
              {/* Method Selector Header Button */}
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={() => onSelectMethod(item.type)}
                className={`w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer focus:outline-none ${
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

                {/* Radio Indicator */}
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-600 dark:border-blue-500 dark:bg-blue-500 text-white'
                      : 'border-slate-300 dark:border-slate-700 bg-transparent'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </button>

              {/* Dynamic Interactive Input Sub-Form for Selected Method */}
              {isSelected && (
                <div className="px-4 pb-4 pt-1 border-t border-blue-100 dark:border-blue-900/60 mt-1 space-y-3">
                  {/* UPI Method Details */}
                  {item.type === PaymentMethodType.UPI && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Enter UPI Virtual Payment Address (VPA)
                        </label>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                          ✓ Any Dummy UPI ID Accepted
                        </span>
                      </div>

                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => updateField('upiId', e.target.value)}
                        placeholder="e.g. test@upi or success@okhdfcbank"
                        className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />

                      {/* 1-Click Quick Autofill Chips */}
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                          Quick test autofill:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {testUpiChips.map((chip) => (
                            <button
                              key={chip.id}
                              type="button"
                              onClick={() => updateField('upiId', chip.id)}
                              className={`text-[10px] font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                                upiId === chip.id
                                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                              }`}
                            >
                              {chip.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card Method Details */}
                  {item.type === PaymentMethodType.CARD && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Card Details (Dummy / Test Cards Supported)
                        </label>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                          ✓ Test Cards Approved
                        </span>
                      </div>

                      <div className="space-y-2">
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => updateField('cardNumber', e.target.value)}
                          placeholder="Card Number (e.g. 4111 1111 1111 1111)"
                          className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={expiry}
                            onChange={(e) => updateField('expiry', e.target.value)}
                            placeholder="MM/YY (12/28)"
                            className="px-3.5 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                          />
                          <input
                            type="password"
                            maxLength={4}
                            value={cvv}
                            onChange={(e) => updateField('cvv', e.target.value)}
                            placeholder="CVV (123)"
                            className="px-3.5 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                          />
                        </div>

                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => updateField('cardHolder', e.target.value)}
                          placeholder="Name on Card"
                          className="w-full px-3.5 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                      </div>

                      {/* 1-Click Card Autofills */}
                      <div className="space-y-1 pt-0.5">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                          Quick test card presets:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {testCards.map((c) => (
                            <button
                              key={c.label}
                              type="button"
                              onClick={() => {
                                updateField('cardNumber', c.number);
                                updateField('expiry', c.exp);
                                updateField('cvv', c.cvv);
                              }}
                              className={`text-[10px] font-mono px-2 py-1 rounded-lg border transition-all cursor-pointer ${
                                cardNumber === c.number
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                              }`}
                            >
                              {c.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Net Banking Bank Selector */}
                  {item.type === PaymentMethodType.NET_BANKING && (
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                        Select Bank (Sandbox simulation enabled):
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {banks.map((b) => (
                          <button
                            key={b.code}
                            type="button"
                            onClick={() => updateField('bank', b.code)}
                            className={`p-2 rounded-xl border text-xs font-medium text-left transition-all cursor-pointer ${
                              selectedBank === b.code
                                ? 'bg-blue-600 text-white border-blue-600 font-bold'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            {b.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Wallet Selector */}
                  {item.type === PaymentMethodType.WALLET && (
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                        Select Wallet (Sandbox simulation enabled):
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {wallets.map((w) => (
                          <button
                            key={w.code}
                            type="button"
                            onClick={() => updateField('wallet', w.code)}
                            className={`p-2 rounded-xl border text-xs font-medium text-center transition-all cursor-pointer ${
                              selectedWallet === w.code
                                ? 'bg-blue-600 text-white border-blue-600 font-bold'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            {w.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
