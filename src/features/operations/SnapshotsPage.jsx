import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { History, Camera, RotateCcw, Clock, ArrowRight, Layers } from 'lucide-react';

export const SnapshotsPage = () => {
  const { activeSimulation } = useSimulation();

  const [snapshots] = useState([
    {
      id: 'SNP-2026-0822-01',
      name: 'Pre-Monsoon Peak Timetable State',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      activeTrains: 84,
      simulationTime: '17:30:00',
      speedFactor: 5.0
    },
    {
      id: 'SNP-2026-0822-02',
      name: 'Bharuch Junction Signal Glitch Injection',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      activeTrains: 86,
      simulationTime: '18:45:00',
      speedFactor: 2.0
    },
    {
      id: 'SNP-2026-0821-03',
      name: 'Vande Bharat 160km/h Overtake Scenario',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      activeTrains: 78,
      simulationTime: '08:15:00',
      speedFactor: 1.0
    }
  ]);

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-white">Simulation State Snapshots</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Point-in-time state captures and historical simulation state restore checkpoints
          </p>
        </div>

        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-sm">
          <Camera className="w-4 h-4" />
          <span>Capture Current State</span>
        </button>
      </div>

      {/* Snapshots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {snapshots.map((s) => (
          <div
            key={s.id}
            className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-400">{s.id}</span>
                <span className="text-[10px] font-mono text-slate-500">
                  {new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white">{s.name}</h4>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1 text-xs font-mono">
                <div className="text-slate-400">Active Trains: <strong className="text-white">{s.activeTrains}</strong></div>
                <div className="text-slate-400">Simulation Time: <strong className="text-blue-300">{s.simulationTime}</strong></div>
                <div className="text-slate-400">Speed: <strong className="text-slate-200">{s.speedFactor}×</strong></div>
              </div>
            </div>

            <button className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer border border-slate-700 flex items-center justify-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Simulation State</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SnapshotsPage;
