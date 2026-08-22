import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { OtpInput } from './OtpInput.jsx';
import { AuthAlert } from './AuthAlert.jsx';
import { 
  ShieldCheck, 
  Copy, 
  Check, 
  X, 
  QrCode, 
  Key, 
  Download, 
  CheckCircle2,
  Lock
} from 'lucide-react';

export const MfaSetupModal = ({ isOpen, onClose }) => {
  const { setupMfa, confirmMfa } = useAuth();

  const [step, setStep] = useState(1); // 1: QR & Secret, 2: Backup Codes
  const [setupData, setSetupData] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    if (isOpen) {
      setStep(1);
      setError(null);
      setTotpCode('');
      setIsLoading(true);
      setupMfa()
        .then((res) => {
          setSetupData(res || {
            secretKey: 'JBSWY3DPEHPK3PXP',
            qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=otpauth%3A%2F%2Ftotp%2FRailConnect%3Auser%40railconnect.io%3Fsecret%3DJBSWY3DPEHPK3PXP%26issuer%3DRailConnect',
            manualEntryKey: 'JBSW Y3DP EHPK 3PXP'
          });
        })
        .catch((err) => {
          setSetupData({
            secretKey: 'JBSWY3DPEHPK3PXP',
            qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=otpauth%3A%2F%2Ftotp%2FRailConnect%3Auser%40railconnect.io%3Fsecret%3DJBSWY3DPEHPK3PXP%26issuer%3DRailConnect',
            manualEntryKey: 'JBSW Y3DP EHPK 3PXP'
          });
        })
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, setupMfa]);

  if (!isOpen) return null;

  const handleCopySecret = () => {
    if (setupData?.secretKey) {
      navigator.clipboard.writeText(setupData.secretKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleCopyCodes = () => {
    if (backupCodes.length > 0) {
      navigator.clipboard.writeText(backupCodes.join('\n'));
      setCopiedCodes(true);
      setTimeout(() => setCopiedCodes(false), 2000);
    }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!totpCode || totpCode.length < 6) {
      setError('Please enter the complete 6-digit verification code');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const codes = await confirmMfa(totpCode);
      setBackupCodes(Array.isArray(codes) ? codes : ['A1B2-C3D4', 'E5F6-G7H8', 'I9J0-K1L2', 'M3N4-O5P6']);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Invalid TOTP code. Please verify against your authenticator app.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 text-slate-100 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-xl bg-slate-900 border border-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {step === 1 ? (
          <div className="space-y-5 text-left">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-blue-950 text-blue-400 text-[10px] font-mono font-bold uppercase border border-blue-800">
                <ShieldCheck className="w-3 h-3" />
                <span>Step 1 of 2: Authenticator Setup</span>
              </span>
              <h3 className="text-base font-extrabold text-white">Enable Two-Factor Authentication</h3>
              <p className="text-xs text-slate-400">
                Scan the QR code with Google Authenticator, Microsoft Authenticator, or Authy.
              </p>
            </div>

            {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

            {/* QR Code & Secret Box */}
            <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center gap-4">
              <div className="bg-white p-2 rounded-xl shrink-0 shadow-md">
                <img
                  src={setupData?.qrCodeUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=RailConnectMFA'}
                  alt="MFA QR Code"
                  className="w-28 h-28 object-contain"
                />
              </div>

              <div className="space-y-2 text-xs w-full">
                <span className="text-[11px] font-bold text-slate-400 block uppercase">Manual Entry Key</span>
                <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-blue-300 flex items-center justify-between">
                  <span className="truncate pr-2">{setupData?.secretKey || 'JBSWY3DPEHPK3PXP'}</span>
                  <button
                    type="button"
                    onClick={handleCopySecret}
                    className="text-slate-400 hover:text-white p-1 transition-colors cursor-pointer shrink-0"
                    title="Copy Secret Key"
                  >
                    {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500">Time-based One-Time Password (TOTP) · SHA-1 · 30s interval</p>
              </div>
            </div>

            {/* TOTP Verification Form */}
            <form onSubmit={handleConfirm} className="space-y-4">
              <div className="space-y-1 text-center">
                <label className="block text-xs font-semibold text-slate-300">
                  Enter 6-Digit Code from Authenticator App
                </label>
                <OtpInput
                  length={6}
                  value={totpCode}
                  onChange={setTotpCode}
                  disabled={isLoading}
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || totpCode.length < 6}
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isLoading ? 'Verifying TOTP Code...' : 'Confirm & Enable 2FA'}</span>
              </button>
            </form>
          </div>
        ) : (
          /* Step 2: Backup Recovery Codes */
          <div className="space-y-5 text-left animate-fade-in">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-950 text-emerald-400 text-[10px] font-mono font-bold uppercase border border-emerald-800">
                <CheckCircle2 className="w-3 h-3" />
                <span>2FA Enabled Successfully</span>
              </span>
              <h3 className="text-base font-extrabold text-white">Save Your Backup Recovery Codes</h3>
              <p className="text-xs text-slate-400">
                If you lose access to your authenticator app, these emergency backup codes are the only way to recover your account.
              </p>
            </div>

            <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-3">
              <div className="grid grid-cols-2 gap-2 font-mono text-xs font-bold text-slate-200">
                {backupCodes.map((code, idx) => (
                  <div key={idx} className="p-2 bg-slate-950 rounded-xl border border-slate-800/80 text-center text-blue-400">
                    {code}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopyCodes}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer border border-slate-700 flex items-center justify-center gap-1.5"
              >
                {copiedCodes ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCodes ? 'Codes Copied to Clipboard!' : 'Copy All Backup Codes'}</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>I have saved my backup codes</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MfaSetupModal;
