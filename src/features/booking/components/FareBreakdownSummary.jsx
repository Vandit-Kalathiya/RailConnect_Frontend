import React, { useState } from 'react';
import { Tag, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';

export const FareBreakdownSummary = ({
  fareBreakdown,
  appliedCoupon,
  applyPromoCode,
  onOpenPaymentModal,
  onBackStep
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState(null);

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
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
      <h4 className="text-sm font-bold text-slate-900">Fare Summary & Payment</h4>

      {/* Itemized Fare List */}
      <div className="space-y-2.5 text-xs divide-y divide-slate-100">
        <div className="flex justify-between pt-1">
          <span className="text-slate-600">Base Railway Ticket Fare:</span>
          <span className="font-mono font-bold text-slate-900">₹{fareBreakdown.baseFare}</span>
        </div>

        {fareBreakdown.cancellationFee > 0 && (
          <div className="flex justify-between pt-2">
            <span className="text-slate-600">Zero-Deduction Cancellation Protection:</span>
            <span className="font-mono font-bold text-emerald-600">₹{fareBreakdown.cancellationFee}</span>
          </div>
        )}

        <div className="flex justify-between pt-2">
          <span className="text-slate-600">IRCTC PRS Gateway & Convenience Fee:</span>
          <span className="font-mono font-bold text-slate-900">₹{fareBreakdown.irctcConvenienceFee || 20}</span>
        </div>

        <div className="flex justify-between pt-2">
          <span className="text-slate-600">GST (Goods & Services Tax 5%):</span>
          <span className="font-mono font-bold text-slate-900">₹{fareBreakdown.gst}</span>
        </div>

        {fareBreakdown.discount > 0 && (
          <div className="flex justify-between pt-2 text-emerald-600 font-bold">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Promo Discount ({appliedCoupon}):
            </span>
            <span className="font-mono">-₹{fareBreakdown.discount}</span>
          </div>
        )}

        <div className="flex justify-between pt-3 text-sm font-extrabold text-slate-900 border-t-2 border-slate-200">
          <span>Total Amount Payable:</span>
          <span className="font-mono text-base text-blue-600">₹{fareBreakdown.total}</span>
        </div>
      </div>

      {/* Promo Code Input */}
      <form onSubmit={handleApplyPromo} className="pt-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Enter Promo Code (e.g. FIRSTTRAIN, DIWALI100)"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 uppercase text-xs border border-slate-200 rounded-xl pl-8 pr-3 py-2.5 outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
          >
            Apply
          </button>
        </div>

        {promoMessage && (
          <p
            className={`text-xs font-semibold mt-1.5 ${
              promoMessage.type === 'success' ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {promoMessage.text}
          </p>
        )}
      </form>

      {/* Action CTA Buttons */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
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
          className="shadow-lg shadow-blue-500/25 font-bold"
        >
          Pay ₹{fareBreakdown.total} & Confirm Ticket
        </Button>
      </div>
    </div>
  );
};
