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
  Sparkles
} from 'lucide-react';

export const PaymentModal = ({ isOpen, onClose }) => {
  const {
    fareBreakdown,
    paymentMethod,
    setPaymentMethod,
    isProcessingPayment,
    paymentStage,
    processPayment
  } = useBooking();

  const { user } = useAuth();
  const [upiId, setUpiId] = useState('viraj@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 8901 2345 6789');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('412');
  const [selectedBank, setSelectedBank] = useState('SBI');

  const methods = [
    { id: 'UPI', label: 'UPI / QR Code', icon: <QrCode className="w-4 h-4" />, sub: 'Instant via GPay, PhonePe, Paytm' },
    { id: 'CARD', label: 'Credit / Debit Card', icon: <CreditCard className="w-4 h-4" />, sub: 'Visa, Mastercard, RuPay' },
    { id: 'NET_BANKING', label: 'Net Banking', icon: <Building2 className="w-4 h-4" />, sub: 'HDFC, SBI, ICICI, Axis' },
    { id: 'RAIL_CREDITS', label: `RailConnect Wallet (₹${user?.railCredits || 1450})`, icon: <Wallet className="w-4 h-4" />, sub: '1-Click Instant Zero-Fee Payment' }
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
      subtitle={`Total Amount: ₹${fareBreakdown.totalFare}`}
      size="lg"
      showClose={!isProcessingPayment}
    >
      {isProcessingPayment ? (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400 animate-spin"></div>
            <Lock className="w-6 h-6 text-blue-600 dark:text-blue-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Processing Secure PRS Transaction
            </h3>
            <p className="text-xs font-mono text-blue-600 dark:text-blue-400 font-semibold animate-pulse">
              {paymentStage || 'Authorizing with Bank Gateway...'}
            </p>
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
                  <span>A collect request will be sent to your UPI App.</span>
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

          {/* Security Badge */}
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
              Authorize & Pay ₹{fareBreakdown.totalFare}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};
