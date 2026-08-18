import React from 'react';
import { TrendingUp, Award, MapPin, Zap, ShieldCheck } from 'lucide-react';

export const TravelInsights = () => {
  const stats = [
    { label: 'Total Distance Travelled', value: '4,890 km', icon: <MapPin className="w-4 h-4 text-blue-600" />, sub: 'Top 5% Railway Explorer' },
    { label: 'Journeys Completed', value: '18 Trips', icon: <TrendingUp className="w-4 h-4 text-emerald-600" />, sub: '100% On-Time Record' },
    { label: 'Carbon Offset Savings', value: '420 kg CO₂', icon: <Zap className="w-4 h-4 text-amber-600" />, sub: 'vs Equivalent Flights' },
    { label: 'RailConnect Rewards', value: '1,450 Pts', icon: <Award className="w-4 h-4 text-indigo-600" />, sub: '₹1,450 Instant Credits' }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Traveler Analytics & Carbon Impact
          </h3>
          <p className="text-xs text-slate-500">Your verified railway journey milestones and environmental footprint savings</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st, idx) => (
          <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">{st.label}</span>
              <div className="p-1.5 rounded-lg bg-white shadow-2xs">{st.icon}</div>
            </div>
            <span className="text-lg font-mono font-extrabold text-slate-900 block">{st.value}</span>
            <span className="text-[11px] text-emerald-600 font-bold block">{st.sub}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
