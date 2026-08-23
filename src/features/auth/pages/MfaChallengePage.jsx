import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { OtpInput } from '../components/OtpInput.jsx';
import { FormField } from '../components/FormField.jsx';
import { AuthAlert } from '../components/AuthAlert.jsx';
import { ShieldCheck, Key, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';

export const MfaChallengePage = ({ mfaSessionToken, returnUrl }) => {
  const { verifyMfa, mfaSessionToken: contextSessionToken } = useAuth();
  const { navigateTo } = useUI();

  const [useBackupCode, setUseBackupCode] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [backupCode, setBackupCode] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const effectiveSessionToken = mfaSessionToken || contextSessionToken;

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(null);

    const codeToVerify = useBackupCode ? backupCode.trim() : totpCode.trim();

    if (!codeToVerify) {
      setError(useBackupCode ? 'Please enter your 8-character backup recovery code' : 'Please enter the 6-digit authenticator code');
      return;
    }

    setIsLoading(true);
    try {
      await verifyMfa({
        mfaSessionToken: effectiveSessionToken,
        code: codeToVerify
      });
      if (returnUrl) {
        navigateTo(returnUrl);
      } else {
        navigateTo('HOME');
      }
    } catch (err) {
      setError(err.message || 'Invalid verification code. Please check your authenticator app and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Two-Factor Authentication"
      subtitle="Enter the verification code from your authenticator app"
      badgeText="MFA Verification"
      backView="LOGIN"
    >
      {error && <AuthAlert type="error" message={error} onClose={() => setError(null)} />}

      <form onSubmit={handleVerify} className="space-y-5 text-center">
        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 mx-auto flex items-center justify-center">
          <ShieldCheck className="w-7 h-7" />
        </div>

        {!useBackupCode ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-300">
              Open your Google Authenticator, Authy, or Microsoft Authenticator app to view your 6-digit code.
            </p>

            <OtpInput
              length={6}
              value={totpCode}
              onChange={setTotpCode}
              disabled={isLoading}
              autoFocus
            />
          </div>
        ) : (
          <div className="space-y-3 text-left">
            <FormField
              id="mfa-backup-code"
              label="8-Character Backup Recovery Code"
              value={backupCode}
              onChange={(e) => setBackupCode(e.target.value.toUpperCase())}
              placeholder="e.g. A1B2-C3D4"
              icon={Key}
              required
              autoFocus
              helperText="Enter one of your unused backup recovery codes generated during MFA setup"
            />
          </div>
        )}

        <div className="flex items-center justify-between text-xs pt-1">
          <button
            type="button"
            onClick={() => { setUseBackupCode(!useBackupCode); setError(null); }}
            className="text-blue-400 hover:underline font-semibold cursor-pointer"
          >
            {useBackupCode ? 'Use 6-digit Authenticator Code' : 'Lost device? Use backup recovery code'}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('LOGIN')}
            className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading || (!useBackupCode && totpCode.length < 6)}
          className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isLoading ? 'Verifying MFA Code...' : 'Authenticate & Continue'}</span>
        </button>
      </form>
    </AuthLayout>
  );
};

export default MfaChallengePage;
