import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { ScheduleSimulationTrainModal } from '../../components/dialogs/ScheduleSimulationTrainModal.jsx';
import { DeployAdhocSpecialModal } from '../../components/dialogs/DeployAdhocSpecialModal.jsx';
import { PlaySquare, Play, Pause, Square, RotateCcw, Plus, ShieldAlert, Train, Zap } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const SimulationControlPage = () => {
  const {
    activeSimulation,
    simulationsList,
    simStatus,
    speedFactor,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    stopSimulation,
    setSpeed,
    switchSimulation,
    createSimulation
  } = useSimulation();

  const [isCreatingSim, setIsCreatingSim] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isAdhocModalOpen, setIsAdhocModalOpen] = useState(false);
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
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Top Header Card */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <PlaySquare className="w-5 h-5 text-purple-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Simulation Engine & Clock Control Center</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Real-time discrete event scheduler, simulation speeds, clock modes, and scenario management
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsScheduleModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-sm"
            title="Schedule Catalog Train onto Grid (Section 4.1)"
          >
            <Train className="w-3.5 h-3.5" />
            <span>Schedule Train</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAdhocModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-sm"
            title="Deploy Ad-hoc Special Train (Section 4.3)"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Deploy Special</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreatingSim(!isCreatingSim)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--foreground)] border border-[var(--border-strong)] font-semibold text-xs transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Scenario</span>
          </button>
        </div>
      </div>

      {/* New Simulation Drawer / Form */}
      {isCreatingSim && (
        <form onSubmit={handleCreate} className="bg-[var(--card)] border border-blue-500/60 rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4 animate-fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-sm font-bold text-[var(--foreground)]">Initialize New Railway Simulation</h3>
            <span className="text-xs text-blue-400 font-mono">API Gateway :4000 → Simulation Service</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">Scenario Name</label>
              <input
                type="text"
                placeholder="e.g., Fog Contingency Winter 2026"
                value={newSimName}
                onChange={(e) => setNewSimName(e.target.value)}
                className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">Clock Mode</label>
              <select
                value={newSimClockMode}
                onChange={(e) => setNewSimClockMode(e.target.value)}
                className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
              >
                <option value="REAL_TIME">REAL_TIME (1s real = 1s sim)</option>
                <option value="ACCELERATED">ACCELERATED (Multiplied)</option>
                <option value="STEPPED">STEPPED (Discrete Tick)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">Initial Speed</label>
              <select
                value={newSimSpeed}
                onChange={(e) => setNewSimSpeed(Number(e.target.value))}
                className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
              >
                <option value="1">1.0×</option>
                <option value="2">2.0×</option>
                <option value="5">5.0×</option>
                <option value="10">10.0×</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">PRNG Seed</label>
              <input
                type="number"
                value={newSimSeed}
                onChange={(e) => setNewSimSeed(Number(e.target.value))}
                className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={() => setIsCreatingSim(false)}
              className="px-3 py-1.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--muted-foreground)] text-xs font-semibold cursor-pointer"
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
        <div className="lg:col-span-8 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
            <div>
              <span className="text-[10px] text-[var(--muted-foreground)] uppercase font-bold tracking-wider">Active Instance</span>
              <h3 className="text-base font-extrabold text-[var(--foreground)] mt-0.5">{activeSimulation.name}</h3>
            </div>
            <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase border ${
              simStatus === 'RUNNING' ? 'bg-emerald-950 text-emerald-400 border-emerald-800' :
              simStatus === 'PAUSED' ? 'bg-amber-950 text-amber-300 border-amber-800' : 'bg-[var(--secondary)] text-[var(--muted-foreground)] border-[var(--border-strong)]'
            }`}>
              ● {simStatus}
            </span>
          </div>

          {/* Master Playback Controls */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-wider block">Master Playback State</span>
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
                className="p-3.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--foreground)] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer border border-[var(--border-strong)] transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset to Now</span>
              </button>
            </div>
          </div>

          {/* Speed Preset Multiplying Buttons */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-wider block">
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
                      : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-sunken)] border border-[var(--border)]'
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
            <p className="text-[11px] text-[var(--muted-foreground)]">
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
        <div className="lg:col-span-4 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Simulation Scenarios</h3>
            <span className="text-[10px] font-mono text-[var(--muted-foreground)]">{simulationsList.length} Total</span>
          </div>

          {simulationsList.length === 0 ? (
            <EmptyState
              icon={<PlaySquare className="w-8 h-8" />}
              title="No scenarios"
              description="No simulation scenarios created yet. Use New Scenario to initialize a railway simulation."
            />
          ) : (
          <Stagger stagger={0.03} className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {simulationsList.map((sim) => {
              const isSelected = activeSimulation.id === sim.id;
              return (
                <StaggerItem key={sim.id}>
                <MotionCard
                  onClick={() => switchSimulation(sim.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-blue-950/60 border-blue-500 shadow-md'
                      : 'bg-[var(--surface-sunken)] border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[var(--foreground)] truncate pr-2">{sim.name}</span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                      sim.status === 'RUNNING' ? 'bg-emerald-950 text-emerald-400' : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'
                    }`}>
                      {sim.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[var(--muted-foreground)]">
                    <span>Speed: {sim.speedFactor || 1.0}×</span>
                    <span>Seed: {sim.seed || 42}</span>
                  </div>
                </MotionCard>
                </StaggerItem>
              );
            })}
          </Stagger>
          )}
        </div>
      </div>

      {/* Schedule Simulation Train Modal (Section 4.1) */}
      <ScheduleSimulationTrainModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
      />

      {/* Deploy Ad-Hoc Special Train Modal (Section 4.3) */}
      <DeployAdhocSpecialModal
        isOpen={isAdhocModalOpen}
        onClose={() => setIsAdhocModalOpen(false)}
      />
    </PageTransition>
  );
};

export default SimulationControlPage;
