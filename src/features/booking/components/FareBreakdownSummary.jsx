import { useState } from "react";
import { Tag, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';

export const FareBreakdownSummary = ({
  fareBreakdown = {},
  appliedCoupon,
  applyPromoCode,
  onOpenPaymentModal,
  onBackStep
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState(null);

  const totalAmount = fareBreakdown.totalFare ?? fareBreakdown.total ?? 0;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput.trim().toUpperCase());
    if (res.success) {
      setPromoMessage({ type: 'success', text: `Promo code ${promoInput.toUpperCase()} applied (-₹${res.discount})!` });
    } else {
      setPromoMessage({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5 transition-colors">
      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Fare Summary & Payment</h4>

      {/* Itemized Fare List */}
      <div className="space-y-2.5 text-xs divide-y divide-slate-100 dark:divide-slate-800">
        <div className="flex justify-between pt-1">
          <span className="text-slate-600 dark:text-slate-400">Base Railway Ticket Fare:</span>
          <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">₹{fareBreakdown.baseFare ?? 0}</span>
        </div>

        {(fareBreakdown.reservationFee > 0 || fareBreakdown.superfastCharge > 0) && (
          <div className="flex justify-between pt-2">
            <span className="text-slate-600 dark:text-slate-400">Reservation & Superfast Charges:</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">₹{(fareBreakdown.reservationFee || 0) + (fareBreakdown.superfastCharge || 0)}</span>
          </div>
        )}

        {fareBreakdown.cancellationFee > 0 && (
          <div className="flex justify-between pt-2">
            <span className="text-slate-600 dark:text-slate-400">Zero-Deduction Cancellation Protection:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">₹{fareBreakdown.cancellationFee}</span>
          </div>
        )}

        <div className="flex justify-between pt-2">
          <span className="text-slate-600 dark:text-slate-400">IRCTC PRS Gateway & Convenience Fee:</span>
          <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">₹{fareBreakdown.irctcConvenienceFee || 20}</span>
        </div>

        <div className="flex justify-between pt-2">
          <span className="text-slate-600 dark:text-slate-400">GST (Goods & Services Tax 5%):</span>
          <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">₹{fareBreakdown.gst ?? 0}</span>
        </div>

        {fareBreakdown.discount > 0 && (
          <div className="flex justify-between pt-2 text-emerald-600 dark:text-emerald-400 font-bold">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Promo Discount ({appliedCoupon?.code || appliedCoupon || 'APPLIED'}):
            </span>
            <span className="font-mono tabular-nums">-₹{fareBreakdown.discount}</span>
          </div>
        )}

        <div className="flex justify-between pt-3 text-sm font-extrabold text-slate-900 dark:text-white border-t-2 border-slate-200 dark:border-slate-800">
          <span>Total Amount Payable:</span>
          <span className="font-mono text-base text-teal-700 dark:text-teal-400 tabular-nums">₹{totalAmount}</span>
        </div>
      </div>

      {/* Promo Code Input */}
      <form onSubmit={handleApplyPromo} className="pt-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Enter Promo Code (e.g. FIRSTTRAIN, DIWALI100)"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 uppercase text-xs border border-slate-200 dark:border-slate-700 rounded-xl pl-8 pr-3 py-2.5 outline-none focus:border-teal-600 dark:focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
          >
            Apply
          </button>
        </div>

        {promoMessage && (
          <p
            className={`text-xs font-semibold mt-1.5 ${
              promoMessage.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {promoMessage.text}
          </p>
        )}
      </form>

      {/* Action CTA Buttons */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="md"
          onClick={onBackStep}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Edit Details
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={onOpenPaymentModal}
          rightIcon={<ArrowRight className="w-4 h-4" />}
          className="shadow-lg shadow-teal-700/20 font-bold tabular-nums"
        >
          Pay ₹{totalAmount} & Confirm Ticket
        </Button>
      </div>
    </div>
  );
};
