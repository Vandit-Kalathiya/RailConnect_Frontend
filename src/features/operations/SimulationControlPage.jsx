import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { 
  PlaySquare, 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Gauge, 
  Clock, 
  Sparkles, 
  Plus, 
  ShieldAlert, 
  Cpu, 
  CheckCircle2,
  Server
} from 'lucide-react';

export const SimulationControlPage = () => {
  const { 
    activeSimulation, 
    simulationsList, 
    simStatus, 
    speedFactor, 
    clockTime, 
    startSimulation, 
    pauseSimulation, 
    resumeSimulation, 
    stopSimulation, 
    setSpeed, 
    switchSimulation, 
    createSimulation 
  } = useSimulation();

  const [isCreatingSim, setIsCreatingSim] = useState(false);
  const [newSimName, setNewSimName] = useState('');
  const [newSimClockMode, setNewSimClockMode] = useState('REAL_TIME');
  const [newSimSpeed, setNewSimSpeed] = useState(1.0);
  const [newSimSeed, setNewSimSeed] = useState(42);

  const speeds = [0.5, 1.0, 2.0, 5.0, 10.0, 30.0, 60.0];

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newSimName.trim()) return;
    await createSimulation({
      name: newSimName,
      clockMode: newSimClockMode,
      speedFactor: newSimSpeed,
      seed: newSimSeed
    });
    setNewSimName('');
    setIsCreatingSim(false);
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Top Header Card */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <PlaySquare className="w-5 h-5 text-purple-400" />
            <h2 className="text-base font-extrabold text-white">Simulation Engine & Clock Control Center</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time discrete event scheduler, simulation speeds, clock modes, and scenario management
          </p>
        </div>

        <button
          onClick={() => setIsCreatingSim(!isCreatingSim)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Simulation Scenario</span>
        </button>
      </div>

      {/* New Simulation Drawer / Form */}
      {isCreatingSim && (
        <form onSubmit={handleCreate} className="bg-[#0F172A] border border-blue-500/60 rounded-2xl p-5 shadow-2xl space-y-4 animate-fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Initialize New Railway Simulation</h3>
            <span className="text-xs text-blue-400 font-mono">API Gateway :4000 → Simulation Service</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Scenario Name</label>
              <input
                type="text"
                placeholder="e.g., Fog Contingency Winter 2026"
                value={newSimName}
                onChange={(e) => setNewSimName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Clock Mode</label>
              <select
                value={newSimClockMode}
                onChange={(e) => setNewSimClockMode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="REAL_TIME">REAL_TIME (1s real = 1s sim)</option>
                <option value="ACCELERATED">ACCELERATED (Multiplied)</option>
                <option value="STEPPED">STEPPED (Discrete Tick)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Speed</label>
              <select
                value={newSimSpeed}
                onChange={(e) => setNewSimSpeed(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="1">1.0×</option>
                <option value="2">2.0×</option>
                <option value="5">5.0×</option>
                <option value="10">10.0×</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">PRNG Seed</label>
              <input
                type="number"
                value={newSimSeed}
                onChange={(e) => setNewSimSeed(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreatingSim(false)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer shadow-md"
            >
              Create Simulation
            </button>
          </div>
        </form>
      )}

      {/* Main Simulation Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Master Controls */}
        <div className="lg:col-span-8 bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Active Instance</span>
              <h3 className="text-base font-extrabold text-white mt-0.5">{activeSimulation.name}</h3>
            </div>
            <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase border ${
              simStatus === 'RUNNING' ? 'bg-emerald-950 text-emerald-400 border-emerald-800' :
              simStatus === 'PAUSED' ? 'bg-amber-950 text-amber-300 border-amber-800' : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              ● {simStatus}
            </span>
          </div>

          {/* Master Playback Controls */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Master Playback State</span>
            <div className="grid grid-cols-3 gap-3">
              {simStatus === 'RUNNING' ? (
                <button
                  onClick={pauseSimulation}
                  className="p-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                >
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause Simulation</span>
                </button>
              ) : (
                <button
                  onClick={simStatus === 'PAUSED' ? resumeSimulation : () => startSimulation()}
                  className="p-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Run Simulation</span>
                </button>
              )}

              <button
                onClick={stopSimulation}
                className="p-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>Stop Engine</span>
              </button>

              <button
                onClick={() => startSimulation({ startTime: new Date().toISOString() })}
                className="p-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer border border-slate-700 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset to Now</span>
              </button>
            </div>
          </div>

          {/* Speed Preset Multiplying Buttons */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Time Multiplier / Warp Factor
            </span>
            <div className="grid grid-cols-7 gap-2">
              {speeds.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`py-3 rounded-xl font-mono font-bold text-xs cursor-pointer transition-all ${
                    speedFactor === s
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-105'
                      : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>

          {/* Emergency Stop Guard */}
          <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-red-400 font-bold text-xs">
              <ShieldAlert className="w-4 h-4" />
              <span>EMERGENCY DISPATCH SAFETY STOP</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Instantly sets all signals to DANGER (Red), halts all train movement across the corridor, and freezes the simulation clock.
            </p>
            <button
              onClick={stopSimulation}
              className="px-4 py-2 rounded-xl bg-red-700 hover:bg-red-600 text-white font-extrabold text-xs cursor-pointer shadow-lg"
            >
              TRIGGER EMERGENCY FREEZE
            </button>
          </div>
        </div>

        {/* Right Column (4 cols): Simulation Scenarios Roster */}
        <div className="lg:col-span-4 bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Simulation Scenarios</h3>
            <span className="text-[10px] font-mono text-slate-500">{simulationsList.length} Total</span>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {simulationsList.map((sim) => {
              const isSelected = activeSimulation.id === sim.id;
              return (
                <div
                  key={sim.id}
                  onClick={() => switchSimulation(sim.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-blue-950/60 border-blue-500 shadow-md'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-white truncate pr-2">{sim.name}</span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                      sim.status === 'RUNNING' ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {sim.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Speed: {sim.speedFactor || 1.0}×</span>
                    <span>Seed: {sim.seed || 42}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulationControlPage;
