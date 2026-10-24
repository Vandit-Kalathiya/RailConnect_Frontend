import { normalizeMfaSetup } from '../utils/mfaSetup.js';
import { Modal } from '../../../components/ui/Modal.jsx';
import { useState, useEffect } from "react";
import { useAuth } from "../../../context/useAuth.js";
import { OtpInput } from './OtpInput.jsx';
import { AuthAlert } from './AuthAlert.jsx';
import { ShieldCheck, Copy, Check, QrCode, Download, CheckCircle2, ShieldOff, AlertTriangle } from "lucide-react";

export function MfaSetupModal({ isOpen, onClose }) {
  return isOpen ? <MfaSetupContent onClose={onClose} /> : null;
}

const MfaSetupContent = ({ onClose }) => {
  const { user, setupMfa, confirmMfa, disableMfa } = useAuth();

  const [step, setStep] = useState(1); // 1: Setup/Active, 2: Backup Codes, 3: Disable Confirm
  const [setupData, setSetupData] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const [isLoading, setIsLoading] = useState(!user?.mfaEnabled);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (user?.mfaEnabled) return;
    let cancelled = false;
    setupMfa().then(response => {
      if (cancelled) return;
      setSetupData(normalizeMfaSetup(response));
    }).catch(error => {
      if (!cancelled) setError(error.message || 'Authenticator setup is unavailable. Close this dialog and try again.');
    }).finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [user?.mfaEnabled, setupMfa]);
  const handleCopySecret = async () => {
    if (setupData?.secret) {
      try { await navigator.clipboard.writeText(setupData.secret); } catch { setError('Could not copy the key. Select and copy it manually.'); return; }
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleCopyCodes = async () => {
    if (backupCodes.length > 0) {
      try { await navigator.clipboard.writeText(backupCodes.join('\n')); } catch { setError('Could not copy recovery codes. Download them instead.'); return; }
      setCopiedCodes(true);
      setTimeout(() => setCopiedCodes(false), 2000);
    }
  };

  const handleDownloadCodes = () => {
    if (backupCodes.length > 0) {
      const content = `====================================================\n` +
                      `RAILCONNECT EMERGENCY 2FA BACKUP RECOVERY CODES\n` +
                      `Generated on: ${new Date().toLocaleString()}\n` +
                      `====================================================\n\n` +
                      `Each code can be used ONCE to log in if you lose access to your authenticator app:\n\n` +
                      backupCodes.map((code, i) => `[${i + 1}]  ${code}`).join('\n') +
                      `\n\nKeep these backup recovery codes in a secure, confidential place.`;

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `railconnect-mfa-backup-codes-${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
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
      const res = await confirmMfa(totpCode);
      const rawCodes = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
        ? res.data
        : [];

      setBackupCodes(rawCodes);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Invalid TOTP code. Please verify against your authenticator app.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisableMfa = async (e) => {
    e.preventDefault();
    if (!disablePassword) {
      setError('Please enter your current password or 6-digit TOTP code to disable 2FA');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await disableMfa({
        password: disablePassword,
        verification: disablePassword
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to disable 2FA. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatSecret = (sec = '') => {
    return sec.match(/.{1,4}/g)?.join(' ') || sec;
  };

  return (
    <Modal isOpen onClose={isLoading ? () => {} : onClose} title="Authenticator settings" role={step === 3 ? 'alertdialog' : 'dialog'}>
      <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 text-slate-100 relative">
{/* VIEW A: User already has MFA Enabled */}
        {user?.mfaEnabled && step === 1 ? (
          <div className="space-y-5 text-left animate-fade-in">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-950 text-emerald-400 text-[10px] font-mono font-bold uppercase border border-emerald-800">
                <CheckCircle2 className="w-3 h-3" />
                <span>2FA Protection Active</span>
              </span>
              <h3 className="text-base font-extrabold text-white">Two-Factor Authentication is Enabled</h3>
              <p className="text-xs text-slate-400">
                Your RailConnect account is protected with TOTP authentication codes for logins and security-sensitive actions.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0" />
              <div className="text-xs text-emerald-200">
                <p className="font-bold">Authenticator linked</p>
                <p className="text-[11px] text-emerald-300/80">Google Authenticator / Microsoft Authenticator / Authy</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldOff className="w-4 h-4" />
                <span>Disable 2FA</span>
              </button>

              <button
                type="button"
                aria-label="Close authenticator setup" onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Done</span>
              </button>
            </div>
          </div>
        ) : step === 3 ? (
          /* VIEW B: Disable MFA Confirmation Screen */
          <form onSubmit={handleDisableMfa} className="space-y-5 text-left animate-fade-in">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-rose-950 text-rose-400 text-[10px] font-mono font-bold uppercase border border-rose-800">
                <AlertTriangle className="w-3 h-3" />
                <span>Security Downgrade</span>
              </span>
              <h3 className="text-base font-extrabold text-white">Disable Two-Factor Authentication</h3>
              <p className="text-xs text-slate-400">
                Enter your account password or current 6-digit TOTP code to confirm disabling 2FA.
              </p>
            </div>

            {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Account Password or TOTP Code
              </label>
              <input
                type="password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder="Enter password or 6-digit code"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-sans focus:outline-hidden focus:border-rose-500"
                required
                autoFocus
              />
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !disablePassword}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <ShieldOff className="w-4 h-4" />
                <span>{isLoading ? 'Disabling...' : 'Confirm Disable'}</span>
              </button>
            </div>
          </form>
        ) : step === 1 ? (
          /* VIEW C: Setup Step 1 - QR Code & Secret */
          <div className="space-y-5 text-left">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-blue-950 text-blue-400 text-[10px] font-mono font-bold uppercase border border-blue-800">
                <ShieldCheck className="w-3 h-3" />
                <span>Step 1 of 2: Authenticator Setup</span>
              </span>
              <h3 className="text-base font-extrabold text-white">Enable Two-Factor Authentication (2FA)</h3>
              <p className="text-xs text-slate-400">
                Scan the QR code or enter the manual key in your authenticator app.
              </p>
            </div>

            {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

            {/* QR Code & Secret Box */}
            <div className="p-4 bg-[var(--surface-sunken)] rounded-2xl border border-[var(--border)] flex flex-col sm:flex-row items-center gap-4">
              {/* The QR must stay on a white plate to remain scannable. */}
              <div className="bg-white p-2 rounded-xl shrink-0 shadow-md">
                {setupData?.qrCode ? (
                  <img
                    src={setupData.qrCode}
                    alt="Scan 2FA QR Code"
                    className="w-32 h-32 object-contain"
                  />
                ) : (
                  <div className="w-32 h-32 flex items-center justify-center bg-slate-100 text-slate-400">
                    <QrCode className="w-12 h-12" />
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs w-full min-w-0">
                <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Manual Entry Key</span>
                <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-blue-300 flex items-center justify-between gap-2">
                  <span className="truncate tracking-wider font-semibold select-all">
                    {formatSecret(setupData?.secret || '')}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySecret}
                    className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer shrink-0"
                    title="Copy Secret Key" aria-label="Copy authenticator key" disabled={!setupData?.secret}
                  >
                    {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Algorithm: TOTP · SHA-1 · 30s period · 6 digits</p>
              </div>
            </div>

            {/* TOTP Verification Form */}
            <form onSubmit={handleConfirm} className="space-y-4">
              <div className="space-y-1.5 text-center">
                <label className="block text-xs font-semibold text-slate-300">
                  Enter 6-Digit Verification Code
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
                disabled={isLoading || !setupData?.secret || totpCode.length < 6}
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isLoading ? 'Verifying TOTP Code...' : 'Confirm & Activate 2FA'}</span>
              </button>
            </form>
          </div>
        ) : (
          /* VIEW D: Setup Step 2 - Backup Recovery Codes */
          <div className="space-y-5 text-left animate-fade-in">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-950 text-emerald-400 text-[10px] font-mono font-bold uppercase border border-emerald-800">
                <CheckCircle2 className="w-3 h-3" />
                <span>2FA Enabled Successfully</span>
              </span>
              <h3 className="text-base font-extrabold text-white">Save Your Emergency Recovery Codes</h3>
              <p className="text-xs text-slate-400">
                Save these 8 single-use codes safely. If you lose your phone or authenticator app, each code can be used once as an emergency login key.
              </p>
            </div>

            <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs font-bold text-slate-200">
                {backupCodes.length === 0 && <p role="status" className="col-span-2 text-sm text-amber-300">No recovery codes were returned. Contact support before relying on account recovery.</p>}
                {backupCodes.map((code, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center text-blue-400 select-all tracking-wider">
                    {code}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyCodes}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer border border-slate-700 flex items-center justify-center gap-1.5"
                >
                  {copiedCodes ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCodes ? 'Copied to Clipboard' : 'Copy All'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCodes}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer border border-slate-700 flex items-center justify-center gap-1.5"
                >
                  {downloaded ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5" />}
                  <span>{downloaded ? 'Downloaded!' : 'Download .txt'}</span>
                </button>
              </div>
            </div>

            <button
              aria-label="Close authenticator setup" onClick={onClose}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-lg shadow-emerald-600/30 cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{backupCodes.length ? 'I have saved my recovery codes securely' : 'Close'}</span>
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default MfaSetupModal;
