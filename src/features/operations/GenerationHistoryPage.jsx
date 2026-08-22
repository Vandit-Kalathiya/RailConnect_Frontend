import React, { useState } from 'react';
import { History, CheckCircle2, Clock, Cpu, ArrowLeft } from 'lucide-react';

export const GenerationHistoryPage = ({ onNavigateTab }) => {
  const [history] = useState([
    {
      id: 'RUN-2026-0819-01',
      horizonDays: 7,
      mode: 'ON',
      seed: 42,
      totalCandidates: 84,
      generatedCount: 78,
      rejectedCount: 6,
      conflictsResolved: 14,
      durationMs: 1420,
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'RUN-2026-0818-02',
      horizonDays: 14,
      mode: 'ON',
      seed: 108,
      totalCandidates: 168,
      generatedCount: 154,
      rejectedCount: 14,
      conflictsResolved: 32,
      durationMs: 2850,
      timestamp: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 'RUN-2026-0815-01',
      horizonDays: 30,
      mode: 'DRY_RUN',
      seed: 2026,
      totalCandidates: 360,
      generatedCount: 338,
      rejectedCount: 22,
      conflictsResolved: 56,
      durationMs: 5120,
      timestamp: new Date(Date.now() - 259200000).toISOString()
    }
  ]);

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab && onNavigateTab('GENERATION_DASHBOARD')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Back to Generation Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-extrabold text-white">Generation Run History & Execution Logs</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Historical record of synthesized timetables, candidate rejection rates, and resolution metrics
            </p>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800 font-mono">
                <th className="py-3 px-4">Run ID</th>
                <th className="py-3 px-4">Horizon</th>
                <th className="py-3 px-4">Mode & Seed</th>
                <th className="py-3 px-4">Candidates Synthesized</th>
                <th className="py-3 px-4">Conflicts Auto-Resolved</th>
                <th className="py-3 px-4">Execution Time</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {history.map((h) => (
                <tr key={h.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white">{h.id}</td>
                  <td className="py-3.5 px-4 text-slate-300">{h.horizonDays} Days</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold text-[10px] border border-blue-800">
                      {h.mode}
                    </span>
                    <span className="text-slate-500 ml-2 text-[10px]">Seed: {h.seed}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300">
                    <strong className="text-emerald-400">{h.generatedCount}</strong> / {h.totalCandidates}
                    <span className="text-rose-400 ml-2 text-[10px]">({h.rejectedCount} rej)</span>
                  </td>
                  <td className="py-3.5 px-4 text-purple-300 font-bold">
                    {h.conflictsResolved} Resolved
                  </td>
                  <td className="py-3.5 px-4 text-slate-400">{h.durationMs}ms</td>
                  <td className="py-3.5 px-4 text-right text-slate-500">
                    {new Date(h.timestamp).toLocaleDateString()} {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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

export default GenerationHistoryPage;
