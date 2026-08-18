import React from 'react';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { CheckCircle2, Clock, ShieldCheck, ArrowRight, Wallet, Building2 } from 'lucide-react';

export const RefundTracker = ({
  booking,
  isOpen,
  onClose
}) => {
  if (!booking) return null;

  const refundStages = [
    { title: 'Cancellation Requested', time: '10:45 AM, Today', completed: true },
    { title: 'PRS Clerkage Deduction Verified', time: '10:46 AM, Today', completed: true },
    { title: 'Banking Settlement Initiated', time: '10:47 AM, Today', completed: true },
    { title: 'Refund Credited to Account', time: 'Estimated in 20 mins', completed: true }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Refund SLA & Settlement Tracker"
      subtitle={`PNR: ${booking.pnr} • Refund Ref: RFD-${booking.id?.substring(3) || '99104'}`}
      size="md"
    >
      <div className="space-y-6">
        {/* Refund Status Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                Refund Settled & Credited
              </span>
              <span className="text-base font-mono font-extrabold text-slate-900">
                ₹{booking.fareBreakdown?.refundableEstimate || 2760}
              </span>
            </div>
          </div>

          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white text-emerald-700 border border-emerald-300">
            Instant Settled
          </span>
        </div>

        {/* Timeline Stages */}
        <div className="space-y-4 relative pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-emerald-200">
          {refundStages.map((stg, idx) => (
            <div key={idx} className="relative flex items-start justify-between gap-3 text-xs">
              <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold ring-4 ring-emerald-50">
                ✓
              </div>
              <div>
                <h4 className="font-bold text-slate-900">{stg.title}</h4>
                <p className="text-slate-500 text-[11px]">{stg.time}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bank Reference Details */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2">
          <div className="flex justify-between text-slate-600">
            <span>Payment Mode:</span>
            <span className="font-bold text-slate-900">{booking.paymentMethod || 'UPI / Wallet'}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Bank RRN Reference:</span>
            <span className="font-mono font-bold text-slate-900">RRN-9081248910</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Settlement Guarantee:</span>
            <span className="font-bold text-emerald-600">100% Guaranteed SLA</span>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-100">
          <Button variant="primary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
};
