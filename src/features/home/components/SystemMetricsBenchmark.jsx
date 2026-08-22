import React from 'react';
import { Check, X, Zap, Shield, Clock, TrendingUp, Sparkles } from 'lucide-react';

export const SystemMetricsBenchmark = () => {
  const benchmarks = [
    {
      feature: 'Search & Quota Response Time',
      railconnect: '82 ms (Sub-second)',
      legacy: '3.8 - 6.2 seconds',
      winner: true
    },
    {
      feature: 'Berth Reservation Lock',
      railconnect: '10-Min Authoritative Hold',
      legacy: '0 Min (Lost on timeout)',
      winner: true
    },
    {
      feature: 'Cancellation Refund SLA',
      railconnect: '< 15 Mins Instant UPI',
      legacy: '5 to 7 Banking Days',
      winner: true
    },
    {
      feature: 'Waitlist Confirmation Forecaster',
      railconnect: '96.4% ML Model (Gemini 2.0)',
      legacy: 'Basic historical percentage',
      winner: true
    },
    {
      feature: 'Interactive Coach Schematic Map',
      railconnect: 'Full SVG Berth Selection',
      legacy: 'Dropdown preference only',
      winner: true
    },
    {
      feature: 'Payment Gateway Reliability',
      railconnect: '99.8% Zero-Drop Multi-Rail',
      legacy: 'Frequent bank dropouts',
      winner: true
    }
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-900 text-indigo-700 dark:text-indigo-300 text-xs font-bold shadow-2xs">
          <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Performance & Efficiency Benchmarks</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Next-Gen Engineering vs Legacy Systems
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          See why over 1.2M+ travelers trust RailConnect for seamless, zero-anxiety railway travel.
        </p>
      </div>

      {/* Benchmark Matrix Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-900 dark:bg-slate-950 text-white border-b border-slate-800">
                <th className="p-4 sm:p-5 font-bold uppercase text-[11px] tracking-wider">Feature / Metric</th>
                <th className="p-4 sm:p-5 font-bold text-blue-400 bg-slate-800/80 dark:bg-slate-900/80">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span>RailConnect Architecture</span>
                  </div>
                </th>
                <th className="p-4 sm:p-5 font-bold text-slate-400">Legacy Rail Portals</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {benchmarks.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-900 dark:text-white">
                    {row.feature}
                  </td>
                  <td className="p-4 sm:p-5 font-bold text-blue-700 dark:text-blue-300 bg-blue-50/40 dark:bg-blue-950/20">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-mono font-extrabold">{row.railconnect}</span>
                    </div>
                  </td>
                  <td className="p-4 sm:p-5 font-medium text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
                        <X className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-mono">{row.legacy}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
