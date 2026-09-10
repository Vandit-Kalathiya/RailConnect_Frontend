import React, { useState } from 'react';
import { 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowLeft, 
  Clock, 
  Train,
  Sliders,
  Check
} from 'lucide-react';

export const GenerationPreviewPage = ({ onNavigateTab }) => {
  const [candidates, setCandidates] = useState([]);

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
              <Layers className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-extrabold text-white">Timetable Dry-Run Candidate Preview</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspect synthesized train paths, stops, coach allocations, and auto-resolved conflicts before commit
            </p>
          </div>
        </div>

        {candidates.length > 0 && (
          <button
            onClick={() => onNavigateTab && onNavigateTab('GENERATION_DASHBOARD')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer shadow-md"
          >
            <Check className="w-4 h-4" />
            <span>Commit {candidates.length} Candidates to DB</span>
          </button>
        )}
      </div>

      {/* Candidate List Table */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800">
                <th className="py-3 px-4">Candidate ID</th>
                <th className="py-3 px-4">Train Details</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Coaches / Capacity</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Conflict Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {candidates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 text-xs">
                    No dry-run candidates currently staged. Run timetable generation with DRY_RUN mode to preview paths.
                  </td>
                </tr>
              ) : (
                candidates.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-300">{c.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-xs">{c.trainNumber} - {c.trainName}</div>
                      <div className="text-[10px] text-slate-400">{c.trainType}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-200">{c.route}</td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <div>{c.coaches} Coaches</div>
                      <div className="text-[10px] text-slate-500">{c.berths} Berths</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <div>Dep: {c.departureTime}</div>
                      <div className="text-[10px] text-slate-500">Arr: {c.arrivalTime}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.conflictStatus === 'CLEAR'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : 'bg-purple-950 text-purple-300 border border-purple-800'
                        }`}>
                          {c.conflictStatus}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-sans mt-0.5">{c.conflictDetails}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GenerationPreviewPage;
