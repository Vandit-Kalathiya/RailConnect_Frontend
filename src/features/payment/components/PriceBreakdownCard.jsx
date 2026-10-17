import { useState } from 'react';
import { ChevronDown, ChevronUp, Tag } from 'lucide-react';
import { formatMoney } from '../utils/moneyFormatter.js';

export function PriceBreakdownCard({
  fareBreakdown = {},
  passengersCount = 1,
  totalPayable = null
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  const baseFare = fareBreakdown.baseFare || 2150;
  const reservationFee = fareBreakdown.reservationFee || 40 * passengersCount;
  const superfastCharge = fareBreakdown.superfastCharge || 45 * passengersCount;
  const dynamicPricing = fareBreakdown.dynamicPricing || 0;
  const gst = fareBreakdown.gst || Math.round((baseFare + reservationFee + superfastCharge) * 0.05);
  const travelInsurance = fareBreakdown.travelInsurance || 1 * passengersCount;
  const discount = fareBreakdown.discount || 0;

  const computedTotal = totalPayable !== null && totalPayable !== undefined
    ? totalPayable
    : (fareBreakdown.totalFare || (baseFare + reservationFee + superfastCharge + dynamicPricing + gst + travelInsurance - discount));

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Fare & Price Breakdown
        </h4>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1 hover:underline cursor-pointer"
        >
          {isExpanded ? (
            <>
              Hide details <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              Show details <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 pt-1">
          <div className="flex justify-between">
            <span>Base Fare ({passengersCount} passenger{passengersCount > 1 ? 's' : ''})</span>
            <span className="font-mono text-slate-900 dark:text-white">{formatMoney(baseFare)}</span>
          </div>

          <div className="flex justify-between">
            <span>Reservation & Clerkage Fee</span>
            <span className="font-mono text-slate-900 dark:text-white">{formatMoney(reservationFee)}</span>
          </div>

          {superfastCharge > 0 && (
            <div className="flex justify-between">
              <span>Superfast Surcharge</span>
              <span className="font-mono text-slate-900 dark:text-white">{formatMoney(superfastCharge)}</span>
            </div>
          )}

          {dynamicPricing > 0 && (
            <div className="flex justify-between text-amber-600 dark:text-amber-400">
              <span>Dynamic Quota Adjustment</span>
              <span className="font-mono">+{formatMoney(dynamicPricing)}</span>
            </div>
          )}

          <div className="flex justify-between">
            <span>GST / Taxes (5%)</span>
            <span className="font-mono text-slate-900 dark:text-white">{formatMoney(gst)}</span>
          </div>

          <div className="flex justify-between">
            <span>IRCTC Travel Insurance</span>
            <span className="font-mono text-slate-900 dark:text-white">{formatMoney(travelInsurance)}</span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="flex items-center gap-1">
                <Tag className="w-3 h-3" /> Special Promo Discount
              </span>
              <span className="font-mono">-{formatMoney(discount)}</span>
            </div>
          )}
        </div>
      )}

      {/* Prominent Total Payable */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between">
        <div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Total Payable
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            All taxes & gateway fees included
          </span>
        </div>
        <div className="text-right">
          <span className="text-2xl sm:text-3xl font-mono font-extrabold text-slate-900 dark:text-white">
            {formatMoney(computedTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
