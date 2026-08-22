import React from 'react';
import { Zap, ShieldCheck, Clock, RotateCcw, Sparkles } from 'lucide-react';

export const HeroLiveStatsTicker = () => {
  const stats = [
    {
      icon: <Zap className="w-4 h-4 text-amber-500" />,
      value: '82ms',
      label: 'PRS Gateway Search Latency'
    },
    {
      icon: <Clock className="w-4 h-4 text-blue-500" />,
      value: '10 Mins',
      label: 'Authoritative Seat Hold Lock'
    },
    {
      icon: <RotateCcw className="w-4 h-4 text-emerald-500" />,
      value: '< 15 Mins',
      label: 'Instant UPI Refund Settlement'
    },
    {
      icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
      value: '96.4%',
      label: 'ML Waitlist Prediction Accuracy'
    }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto pt-6 pb-2">
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800 transition-colors">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-3 px-2 ${
              idx > 0 ? 'pt-3 md:pt-0' : ''
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-2xs">
              {stat.icon}
            </div>
            <div>
              <span className="font-mono text-sm sm:text-base font-extrabold text-slate-900 dark:text-white block leading-tight">
                {stat.value}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight block">
                {stat.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
