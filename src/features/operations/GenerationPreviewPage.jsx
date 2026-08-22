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
  const [candidates] = useState([
    {
      id: 'CAND-101',
      trainNumber: '12951',
      trainName: 'Mumbai Rajdhani Express',
      trainType: 'RAJDHANI',
      route: 'MMCT → ADI',
      coaches: 22,
      berths: 1450,
      departureTime: '16:55',
      arrivalTime: '23:45',
      conflictStatus: 'RESOLVED',
      conflictDetails: 'Platform dwell overlap at Vadodara resolved (+2m shift)'
    },
    {
      id: 'CAND-102',
      trainNumber: '12009',
      trainName: 'Mumbai Ahmedabad Shatabdi Express',
      trainType: 'SHATABDI',
      route: 'MMCT → ADI',
      coaches: 18,
      berths: 1120,
      departureTime: '06:20',
      arrivalTime: '12:45',
      conflictStatus: 'CLEAR',
      conflictDetails: 'No section conflict detected'
    },
    {
      id: 'CAND-103',
      trainNumber: '22953',
      trainName: 'Gujarat Superfast Express',
      trainType: 'SUPERFAST',
      route: 'MMCT → ADI',
      coaches: 24,
      berths: 1840,
      departureTime: '05:40',
      arrivalTime: '14:30',
      conflictStatus: 'RESOLVED',
      conflictDetails: 'Reassigned Platform 3 to Platform 4 at Bharuch'
    },
    {
      id: 'CAND-104',
      trainNumber: '20901',
      trainName: 'Vande Bharat Express',
      trainType: 'VANDE_BHARAT',
      route: 'MMCT → ADI',
      coaches: 16,
      berths: 1128,
      departureTime: '06:00',
      arrivalTime: '11:25',
      conflictStatus: 'CLEAR',
      conflictDetails: 'Priority 1 path allocated without impedance'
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
              <Layers className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-extrabold text-white">Timetable Dry-Run Candidate Preview</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspect synthesized train paths, stops, coach allocations, and auto-resolved conflicts before commit
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigateTab && onNavigateTab('GENERATION_DASHBOARD')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer shadow-md"
        >
          <Check className="w-4 h-4" />
          <span>Commit 78 Candidates to DB</span>
        </button>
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
              {candidates.map((c) => (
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GenerationPreviewPage;
