import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { useNotification } from '../../context/NotificationContext.jsx';
import { bookingService } from '../../services/api/bookingService.js';
import { 
  AlertTriangle, 
  RotateCcw, 
  Wallet, 
  Building2, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles,
  HelpCircle
} from 'lucide-react';

export const CancellationModal = ({
  booking,
  isOpen,
  onClose,
  onCancelled
}) => {
  const { showToast } = useNotification();
  const [selectedReason, setSelectedReason] = useState('CHANGE_OF_PLANS');
  const [refundDestination, setRefundDestination] = useState('WALLET');
  const [selectedPassengers, setSelectedPassengers] = useState(
    booking?.passengers ? booking.passengers.map((p) => p.id) : []
  );
  const [isProcessing, setIsProcessing] = useState(false);

  if (!booking) return null;

  const totalPaid = booking.fareBreakdown?.totalFare || 1850;
  const isFullCancellation = selectedPassengers.length === (booking.passengers?.length || 1);
  const estimatedRefund = isFullCancellation
    ? Math.max(0, totalPaid - (booking.travelClass === '3A' ? 180 : 240))
    : Math.floor((totalPaid / (booking.passengers?.length || 1)) * selectedPassengers.length * 0.85);

  const bonusWalletAmount = Math.round(estimatedRefund * 0.05); // 5% extra on wallet refund

  const reasonOptions = [
    { value: 'CHANGE_OF_PLANS', label: 'Change of travel plans', badge: 'Common', sublabel: 'Personal scheduling change' },
    { value: 'TRAIN_DELAYED', label: 'Train delayed / schedule change', badge: 'Full Refund Eligible', sublabel: '> 3 hours delay waiver' },
    { value: 'ALTERNATIVE_TRANSPORT', label: 'Alternative flight/transport chosen', sublabel: 'Switched mode of transit' },
    { value: 'MEDICAL_EMERGENCY', label: 'Medical emergency', badge: 'Priority', sublabel: 'Medical certificate applicable' }
  ];

  const handleTogglePassenger = (id) => {
    setSelectedPassengers((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleConfirmCancel = async () => {
    if (selectedPassengers.length === 0) {
      showToast('error', 'Select Passengers', 'Please select at least one passenger to cancel.');
      return;
    }

    setIsProcessing(true);
    try {
      const res = await bookingService.cancelBooking(booking.pnr || booking.id, { reason: selectedReason, passengerIds: selectedPassengers });
      setIsProcessing(false);
      showToast('success', 'Ticket Cancelled', `Refund of ₹${estimatedRefund} initiated.`);
      onCancelled(res?.data || res);
      onClose();
    } catch (err) {
      setIsProcessing(false);
      showToast('error', 'Cancellation Failed', 'Failed to process cancellation. Please retry.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isProcessing ? () => {} : onClose}
      title="Cancel Ticket & Process Refund"
      subtitle={`PNR: ${booking.pnr} • ${booking.train?.trainName}`}
      size="md"
      showClose={!isProcessing}
    >
      <div className="space-y-5">
        {/* Passenger Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Select Passengers to Cancel
          </label>
          <div className="space-y-1.5">
            {booking.passengers?.map((p) => {
              const isSelected = selectedPassengers.includes(p.id);
              return (
                <div
                  key={p.id}
                  onClick={() => handleTogglePassenger(p.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-300 dark:border-blue-700 shadow-2xs'
                      : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">{p.name}</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">{p.age} yrs • {p.gender}</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                    Coach {p.allocatedSeat?.coach || 'B1'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reason for Cancellation - Custom Select */}
        <div>
          <Select
            label="Reason for Cancellation"
            value={selectedReason}
            onChange={(e) => setSelectedReason(e.target.value)}
            options={reasonOptions}
            leftIcon={<HelpCircle className="w-4 h-4" />}
          />
        </div>

        {/* Refund Destination Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Refund Payout Method
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {/* RailConnect Wallet */}
            <div
              onClick={() => setRefundDestination('WALLET')}
              className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                refundDestination === 'WALLET'
                  ? 'bg-blue-50/80 dark:bg-blue-950/70 border-blue-500 ring-1 ring-blue-500/20'
                  : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">RailConnect Wallet</span>
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block mt-1">
                Instant + ₹{bonusWalletAmount} (5% Extra Bonus)
              </span>
            </div>

            {/* Original Payment Source */}
            <div
              onClick={() => setRefundDestination('SOURCE')}
              className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                refundDestination === 'SOURCE'
                  ? 'bg-blue-50/80 dark:bg-blue-950/70 border-blue-500 ring-1 ring-blue-500/20'
                  : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">Original Bank / UPI</span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                Settled in 2 to 4 hours
              </span>
            </div>
          </div>
        </div>

        {/* Refund Calculation Summary Box */}
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs space-y-1.5">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Ticket Fare (Selected Passengers):</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">₹{totalPaid}</span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>IRCTC Clerkage & Cancellation Deduction:</span>
            <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">-₹{totalPaid - estimatedRefund}</span>
          </div>
          {refundDestination === 'WALLET' && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
              <span>RailConnect Instant Bonus Credit:</span>
              <span className="font-mono">+₹{bonusWalletAmount}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white">
            <span>Total Refund to be Credited:</span>
            <span className="font-mono text-base font-extrabold text-emerald-600 dark:text-emerald-400">
              ₹{refundDestination === 'WALLET' ? estimatedRefund + bonusWalletAmount : estimatedRefund}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isProcessing}>
            Dismiss
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={handleConfirmCancel}
            isLoading={isProcessing}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Confirm Cancellation
          </Button>
        </div>
      </div>
    </Modal>
  );
};
