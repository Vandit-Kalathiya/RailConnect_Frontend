import { PaymentProviderType } from '../types/payment.types.js';
import { Check } from 'lucide-react';

const PROVIDER_METADATA = {
  [PaymentProviderType.RAZORPAY]: {
    name: 'Razorpay Gateway',
    description: 'High success rate UPI & instant card processing',
    badge: 'Recommended'
  },
  [PaymentProviderType.CASHFREE]: {
    name: 'Cashfree Payments',
    description: 'Direct bank routing with instant refund support',
    badge: 'Fast'
  }
};

export function PaymentProviderOption({
  selectedProvider,
  onSelectProvider,
  availableProviders = [PaymentProviderType.RAZORPAY, PaymentProviderType.CASHFREE],
  disabled = false
}) {
  if (!availableProviders || availableProviders.length <= 1) {
    return null;
  }

  return (
    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Payment Partner Gateway
        </span>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          Auto-switches if bank fails
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {availableProviders.map((provider) => {
          const isSelected = selectedProvider === provider;
          const meta = PROVIDER_METADATA[provider] || { name: provider, description: '' };

          return (
            <button
              key={provider}
              type="button"
              disabled={disabled}
              onClick={() => onSelectProvider(provider)}
              className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-600 dark:border-blue-500 ring-1 ring-blue-600 dark:ring-blue-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {meta.name}
                </span>
                {isSelected && (
                  <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                {meta.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
