import { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Check, Receipt } from 'lucide-react';
import { formatMoney } from '../utils/moneyFormatter.js';

export function CollapsibleReceipt({ payment, pnr }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  if (!payment) return null;

  const handleCopy = (text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const transactionId = payment.id || payment.paymentId || 'N/A';
  const providerRef = payment.gatewayPaymentId || payment.gatewayOrderId || 'N/A';
  const method = payment.paymentMethod || 'UPI / Gateway';
  const provider = payment.paymentGateway || 'RAZORPAY';
  const amount = payment.amount || 0;
  const dateFormatted = payment.completedAt || payment.updatedAt || payment.createdAt
    ? new Date(payment.completedAt || payment.updatedAt || payment.createdAt).toLocaleString('en-IN')
    : new Date().toLocaleString('en-IN');

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs text-xs">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Receipt className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">
              Payment & Transaction Receipt
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Tax invoice, gateway references & audit trail
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-500">
          <span className="font-bold">{isOpen ? 'Hide' : 'View'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 pt-0 space-y-2.5 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
          {pnr && (
            <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
              <span>Railway PNR</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">{pnr}</span>
            </div>
          )}

          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span>Total Amount Paid</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">{formatMoney(amount)}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span>Payment Method</span>
            <span className="font-medium text-slate-900 dark:text-white">{method}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span>Processing Gateway</span>
            <span className="font-medium text-slate-900 dark:text-white">{provider}</span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
            <span>RailConnect Transaction Ref</span>
            <div className="flex items-center gap-1.5 font-mono text-slate-900 dark:text-white">
              <span className="truncate max-w-[150px]">{transactionId}</span>
              <button
                type="button"
                onClick={() => handleCopy(transactionId)}
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 cursor-pointer p-0.5"
                title="Copy Transaction ID"
              >
                {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {providerRef !== 'N/A' && (
            <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
              <span>Gateway Bank Reference</span>
              <span className="font-mono text-slate-900 dark:text-white truncate max-w-[170px]">{providerRef}</span>
            </div>
          )}

          <div className="flex justify-between py-1">
            <span>Date & Timestamp</span>
            <span className="text-slate-900 dark:text-white">{dateFormatted}</span>
          </div>
        </div>
      )}
    </div>
  );
}
