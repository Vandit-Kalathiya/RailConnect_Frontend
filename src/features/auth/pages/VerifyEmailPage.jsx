import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { AuthAlert } from '../components/AuthAlert.jsx';
import { CheckCircle2, AlertCircle, RefreshCw, ArrowRight, Mail } from 'lucide-react';

export const VerifyEmailPage = ({ token = '' }) => {
  const { verifyEmail } = useAuth();
  const { navigateTo } = useUI();

  const [status, setStatus] = useState('VERIFYING'); // 'VERIFYING' | 'SUCCESS' | 'ERROR'
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const performVerification = async () => {
      if (!token) {
        if (isMounted) {
          setStatus('ERROR');
          setErrorMessage('No verification token provided in URL.');
        }
        return;
      }

      try {
        await verifyEmail(token);
        if (isMounted) {
          setStatus('SUCCESS');
        }
      } catch (err) {
        if (isMounted) {
          setStatus('ERROR');
          setErrorMessage(err.message || 'Email verification link has expired or is invalid.');
        }
      }
    };

    performVerification();

    return () => { isMounted = false; };
  }, [token, verifyEmail]);

  return (
    <AuthLayout
      title="Email Verification"
      subtitle="Confirming your RailConnect passenger credentials"
      badgeText="Account Verification"
      backView="LOGIN"
    >
      <div className="space-y-6 text-center animate-fade-in py-2">
        {status === 'VERIFYING' && (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 mx-auto flex items-center justify-center animate-spin">
              <RefreshCw className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Verifying Token...</h3>
              <p className="text-xs text-slate-400">Communicating with RailConnect User Security Service</p>
            </div>
          </div>
        )}

        {status === 'SUCCESS' && (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-white">Email Successfully Verified!</h3>
              <p className="text-xs text-slate-300">
                Your account is fully activated. You can now sign in and enjoy verified passenger booking privileges.
              </p>
            </div>

            <button
              onClick={() => navigateTo('LOGIN')}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Sign In to RailConnect</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {status === 'ERROR' && (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 mx-auto flex items-center justify-center">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Verification Failed</h3>
              <p className="text-xs text-rose-300">{errorMessage}</p>
            </div>

            <button
              onClick={() => navigateTo('LOGIN')}
              className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all border border-slate-700 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Back to Sign In</span>
            </button>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};

export default VerifyEmailPage;
