import React from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { SavedPassengersManager } from './SavedPassengersManager.jsx';
import { TravelInsights } from './TravelInsights.jsx';
import { User, ShieldCheck, Mail, Phone, Wallet, Award, Bell } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';

export const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
      {/* Profile Overview Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-blue-500/20">
            {user?.name?.charAt(0) || 'V'}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{user?.name}</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> KYC Verified
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {user?.email}</span>
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {user?.phone}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-right">
          <span className="text-xs text-slate-500 block">RailConnect Wallet</span>
          <span className="text-xl font-mono font-extrabold text-emerald-600 block">
            ₹{user?.railCredits || 1450}
          </span>
          <span className="text-[10px] text-blue-600 font-bold block mt-0.5">Instant Refund Balance</span>
        </div>
      </div>

      {/* Travel Analytics */}
      <TravelInsights />

      {/* Co-Travelers */}
      <SavedPassengersManager />
    </div>
  );
};
