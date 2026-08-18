import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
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

  const methods = [
    { id: 'UPI', label: 'UPI / QR Code', icon: <QrCode className="w-4 h-4" />, sub: 'Instant via GPay, PhonePe, Paytm' },
    { id: 'CARD', label: 'Credit / Debit Card', icon: <CreditCard className="w-4 h-4" />, sub: 'Visa, Mastercard, RuPay' },
    { id: 'NET_BANKING', label: 'Net Banking', icon: <Building2 className="w-4 h-4" />, sub: 'HDFC, SBI, ICICI, Axis' },
    { id: 'RAIL_CREDITS', label: `RailConnect Wallet (₹${user?.railCredits || 1450})`, icon: <Wallet className="w-4 h-4" />, sub: '1-Click Instant Zero-Fee Payment' }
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
            <div className="w-16 h-16 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
            <Lock className="w-6 h-6 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Processing Secure PRS Transaction
            </h3>
            <p className="text-xs font-mono text-blue-600 font-semibold animate-pulse">
              {paymentStage || 'Authorizing with Bank Gateway...'}
            </p>
          </div>

          <p className="text-[11px] text-slate-400 max-w-xs leading-relaxed">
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
                      ? 'bg-blue-50/70 border-blue-500 shadow-xs ring-1 ring-blue-500/20'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className={`p-2 rounded-xl mt-0.5 ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {m.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{m.label}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">{m.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Payment Method Details Form Container */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
            {paymentMethod === 'UPI' && (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Enter UPI VPA ID / Mobile Number
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. mobile@upi"
                  className="w-full bg-white border border-slate-200 text-slate-900 rounded-xl p-3 text-xs font-mono font-bold outline-none focus:border-blue-600"
                />
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>A collect request will be sent to your UPI App.</span>
                </div>
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-900 rounded-xl p-3 text-xs font-mono font-bold outline-none focus:border-blue-600"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full bg-white border border-slate-200 text-slate-900 rounded-xl p-3 text-xs font-mono font-bold outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      CVV / Security Code
                    </label>
                    <input
                      type="password"
                      maxLength="4"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full bg-white border border-slate-200 text-slate-900 rounded-xl p-3 text-xs font-mono font-bold outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'RAIL_CREDITS' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Available RailConnect Balance:</span>
                  <span className="font-mono font-bold text-emerald-600 text-sm">₹{user?.railCredits || 1450}</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Zero transaction fees and instant PNR issuance directly from your pre-loaded balance.
                </p>
              </div>
            )}

            {paymentMethod === 'NET_BANKING' && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Select Bank
                </label>
                <select className="w-full bg-white border border-slate-200 text-slate-900 rounded-xl p-3 text-xs font-bold outline-none">
                  <option>State Bank of India (SBI)</option>
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>Axis Bank</option>
                  <option>Kotak Mahindra Bank</option>
                </select>
              </div>
            )}
          </div>

          {/* Security Badge */}
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>PCI-DSS Compliant • 256-bit TLS Encrypted</span>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={handlePay}
              className="px-6 shadow-md shadow-blue-500/20"
            >
              Authorize & Pay ₹{fareBreakdown.totalFare}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};
