import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { 
  CreditCard, 
  QrCode, 
  Building2, 
  Wallet, 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  Loader2,
  Sparkles,
  Cpu,
  Radio,
  Zap
} from 'lucide-react';

export const PaymentModal = ({ isOpen, onClose }) => {
  const {
    fareBreakdown,
    paymentMethod,
    setPaymentMethod,
    isProcessingPayment,
    paymentStage,
    processPayment,
    passengers,
    selectedTrain
  } = useBooking();

  const { user } = useAuth();
  const [upiId, setUpiId] = useState('user@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 8901 2345 6789');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('412');
  const [selectedBank, setSelectedBank] = useState('SBI');

  const methods = [
    { id: 'UPI', label: 'UPI / QR Code', icon: <QrCode className="w-4 h-4" />, sub: 'Instant GPay, PhonePe, Paytm' },
    { id: 'CARD', label: 'Credit / Debit Card', icon: <CreditCard className="w-4 h-4" />, sub: 'Visa, Mastercard, RuPay' },
    { id: 'NET_BANKING', label: 'Net Banking', icon: <Building2 className="w-4 h-4" />, sub: 'SBI, HDFC, ICICI, Axis' },
    { id: 'RAIL_CREDITS', label: `RailConnect Wallet (₹${user?.railCredits || 1450})`, icon: <Wallet className="w-4 h-4" />, sub: '1-Click Zero-Fee Settlement' }
  ];

  const bankOptions = [
    { value: 'SBI', label: 'State Bank of India (SBI)', badge: 'Fastest', sublabel: 'Direct NetBanking Gateway' },
    { value: 'HDFC', label: 'HDFC Bank', badge: 'Popular', sublabel: 'Zero surcharge' },
    { value: 'ICICI', label: 'ICICI Bank', badge: 'Popular', sublabel: 'Instant confirmation' },
    { value: 'AXIS', label: 'Axis Bank', sublabel: 'NetBanking Gateway' },
    { value: 'KOTAK', label: 'Kotak Mahindra Bank', sublabel: 'NetBanking Gateway' },
    { value: 'PNB', label: 'Punjab National Bank', sublabel: 'NetBanking Gateway' },
    { value: 'BOB', label: 'Bank of Baroda', sublabel: 'NetBanking Gateway' }
  ];

  const handlePay = async () => {
    try {
      await processPayment(paymentMethod);
      onClose();
    } catch (err) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isProcessingPayment ? () => {} : onClose}
      title="Secure 256-Bit Payment Gateway"
      subtitle={`Total Payable: ₹${fareBreakdown.totalFare} (${passengers.length} Passenger${passengers.length > 1 ? 's' : ''})`}
      size="lg"
      showClose={!isProcessingPayment}
    >
      {isProcessingPayment ? (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 dark:border-t-indigo-400 animate-spin"></div>
            <Cpu className="w-8 h-8 text-indigo-600 dark:text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>

          <div className="space-y-2 max-w-sm">
            <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900 uppercase tracking-wider inline-block">
              Executing End-to-End Reservation Saga
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Processing PRS Transaction & AI Allocation
            </h3>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-bold animate-pulse bg-indigo-50/50 dark:bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-100 dark:border-indigo-900">
              {paymentStage || 'Authorizing with Banking Gateway...'}
            </p>
          </div>

          {/* 3-Stage Progress Timeline */}
          <div className="w-full max-w-md bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/80 space-y-2 text-left text-xs">
            <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300 font-medium">
              <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0">✓</span>
              <span>256-Bit Bank Authorization</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300 font-medium">
              <span className="w-4 h-4 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0 animate-spin">⟳</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">Intelligent Seat Allocation Engine Constraint Solver</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-400 dark:text-slate-500 font-medium">
              <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 flex items-center justify-center text-[10px] shrink-0">3</span>
              <span>Indian Railways PRS PNR Issuance & STOMP Dispatch</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-xs leading-relaxed">
            Please do not close or refresh this tab while your Indian Railways PNR is being generated.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Method Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {methods.map((m) => {
              const isSelected = paymentMethod === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/70 border-blue-500 shadow-xs ring-1 ring-blue-500/20'
                      : 'bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-xl mt-0.5 ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                    {m.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{m.label}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{m.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Payment Method Details Form Container */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 sm:p-5 space-y-4">
            {paymentMethod === 'UPI' && (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Enter UPI VPA ID / Mobile Number
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. mobile@upi"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-3 text-xs font-mono font-bold outline-none focus:border-blue-600 dark:focus:border-blue-500"
                />
                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>A collect request will be sent to your UPI App (GPay, PhonePe, Paytm).</span>
                </div>
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-3 text-xs font-mono font-bold outline-none focus:border-blue-600 dark:focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-3 text-xs font-mono font-bold outline-none focus:border-blue-600 dark:focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      CVV / Security Code
                    </label>
                    <input
                      type="password"
                      maxLength="4"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-3 text-xs font-mono font-bold outline-none focus:border-blue-600 dark:focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'RAIL_CREDITS' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Available RailConnect Balance:</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">₹{user?.railCredits || 1450}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Zero transaction fees and instant PNR issuance directly from your pre-loaded balance.
                </p>
              </div>
            )}

            {paymentMethod === 'NET_BANKING' && (
              <div className="space-y-2">
                <Select
                  label="Select Authorized Bank"
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  options={bankOptions}
                  leftIcon={<Building2 className="w-4 h-4" />}
                  searchable
                />
              </div>
            )}
          </div>

          {/* Intelligent Seat Allocation Notice */}
          <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900 text-xs flex items-center gap-2.5">
            <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="text-indigo-950 dark:text-indigo-200">
              Upon successful payment, the <strong>Intelligent Allocation Engine</strong> will assign optimal contiguous berths and generate your official PRS PNR.
            </span>
          </div>

          {/* Security Badge & Pay CTA */}
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>PCI-DSS Compliant • 256-bit TLS Encrypted</span>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={handlePay}
              className="px-6 shadow-md shadow-blue-500/20 font-bold"
            >
              Pay ₹{fareBreakdown.totalFare} & Allocate Seats
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default PaymentModal;
