import { useState } from "react";
import { useAuth } from "../../context/useAuth.js";
import { useUI } from "../../context/useUI.js";
import { SavedPassengersManager } from './SavedPassengersManager.jsx';
import { TravelInsights } from './TravelInsights.jsx';
import { ForYouPanel } from '../../components/engagement/ForYouPanel.jsx';
import { Skeleton, SkeletonText } from '../../components/ui/SkeletonLoader.jsx';
import { MfaSetupModal } from '../auth/components/MfaSetupModal.jsx';
import { ShieldCheck, Mail, Phone, Lock, Smartphone, Key } from "lucide-react";
import { PageTransition, Reveal, AnimatedNumber, MotionCard } from '../../components/ui/Motion.jsx';

export const ProfilePage = () => {
  const { user } = useAuth();
  const { navigateTo } = useUI();
  const [isMfaModalOpen, setIsMfaModalOpen] = useState(false);

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20" role="status" aria-label="Loading your profile">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Skeleton rounded="rounded-3xl" className="w-16 h-16" />
            <div className="space-y-2">
              <Skeleton rounded="rounded-lg" className="h-6 w-40" />
              <Skeleton rounded="rounded-md" className="h-3.5 w-56" />
              <Skeleton rounded="rounded-md" className="h-3.5 w-36" />
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-2 min-w-[160px]">
            <Skeleton rounded="rounded-md" className="h-3 w-28" />
            <Skeleton rounded="rounded-lg" className="h-6 w-20 ml-auto" />
            <Skeleton rounded="rounded-md" className="h-3 w-20 ml-auto" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <Skeleton rounded="rounded-lg" className="h-5 w-40" />
            <Skeleton rounded="rounded-md" className="h-3 w-24" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1].map((i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
                <Skeleton rounded="rounded-md" className="h-3.5 w-44" />
                <SkeletonText lines={2} />
                <Skeleton rounded="rounded-xl" className="h-8 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <PageTransition className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
      {/* Profile Overview Card */}
      <Reveal effect="scale" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-wrap items-center justify-between gap-6 transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-blue-500/20">
            {user?.fullName?.charAt(0) || user?.name?.charAt(0) || 'U'}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">{user?.fullName || user?.name}</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Your account
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {user?.email}</span>
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {user?.phoneNumber || user?.phone}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-right">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">RailConnect Wallet</span>
          <span className="text-xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400 block">
            <AnimatedNumber value={user?.railCredits ?? 0} prefix="₹" />
          </span>
          <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold block mt-0.5">Wallet balance</span>
        </div>
      </Reveal>

      {/* Security & Authentication Management */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Account security</h2>
          </div>
          <span className="text-xs text-slate-500 font-mono">User ID: {user?.id}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Two-Factor Authentication Card */}
          <MotionCard className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900 dark:text-white">Two-Factor Authentication (2FA)</span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                  user?.mfaEnabled
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}>
                  {user?.mfaEnabled ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Protect bookings and admin actions with TOTP authenticator app verification.
              </p>
            </div>

            <button
              onClick={() => setIsMfaModalOpen(true)}
              className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{user?.mfaEnabled ? 'Manage 2FA Settings' : 'Configure Authenticator App'}</span>
            </button>
          </MotionCard>

          {/* Active Sessions Card */}
          <MotionCard className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900 dark:text-white">Device Sessions</span>
                <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-bold">Review devices</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Review logged-in browsers, IP addresses, and revoke unrecognized devices.
              </p>
            </div>

            <button
              onClick={() => navigateTo('ACTIVE_SESSIONS')}
              className="w-full py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Manage Active Sessions</span>
            </button>
          </MotionCard>
        </div>
      </div>

      {/* Travel Analytics */}
      <TravelInsights />

      {/* Real-time Proactive Recommendations (Section 8.4) */}
      <ForYouPanel />

      {/* Co-Travelers */}
      <SavedPassengersManager />

      {/* MFA Modal */}
      <MfaSetupModal
        isOpen={isMfaModalOpen}
        onClose={() => setIsMfaModalOpen(false)}
      />
    </PageTransition>
  );
};

export default ProfilePage;
