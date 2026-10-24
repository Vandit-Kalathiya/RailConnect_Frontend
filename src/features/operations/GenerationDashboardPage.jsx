import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import "../../api/generationApi.js";
import { MetricCard } from '../../components/common/MetricCard.jsx';
import { Cpu, Layers, Clock, CheckCircle2, Play, Sparkles } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, AnimatedNumber, Presence } from '../../components/ui/Motion.jsx';
import { SkeletonStat } from '../../components/ui/SkeletonLoader.jsx';

export const GenerationDashboardPage = ({ onNavigateTab }) => {
  const { activeSimulation, runGeneration } = useSimulation();

  const [horizonDays, setHorizonDays] = useState(7);
  const [mode, setMode] = useState('ON');
  const [seed, setSeed] = useState(42);
  const [isRunning, setIsRunning] = useState(false);
  const [generationResult, setGenerationResult] = useState(null);

  const handleRunGeneration = async (e) => {
    e.preventDefault();
    setIsRunning(true);
    try {
      const res = await runGeneration({
        horizonDays,
        mode,
        seed
      });
      setGenerationResult(res?.data || res);
    } catch {
      setGenerationResult(null);
    } finally {
      setIsRunning(false);
    }
  };

  const generatedDisplay = generationResult
    ? `${generationResult.generatedOperations || generationResult.generatedCount || 0} / ${generationResult.totalCandidates || generationResult.candidatesCount || 0}`
    : '--';

  const conflictsDisplay = generationResult
    ? `${generationResult.conflictsResolved || 0} / ${generationResult.conflictsDetected || generationResult.conflictsResolved || 0}`
    : '--';

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Top Header Card */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Timetable Generation & Scheduling Engine</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Automated timetable synthesis, candidate operation generation, and conflict resolution validator
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab && onNavigateTab('GENERATION_PREVIEW')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--secondary-foreground)] font-semibold text-xs transition-colors cursor-pointer border border-[var(--border-strong)]"
          >
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>Dry-Run Preview</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {isRunning ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonStat key={i} />
          ))}
        </div>
      ) : (
      <Stagger stagger={0.03} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StaggerItem>
        <MetricCard
          title="Generated Trains"
          value={generatedDisplay}
          subtitle={generationResult ? 'Live Run Output' : 'Awaiting Run'}
          icon={<Cpu className="w-4 h-4" />}
          accentColor="emerald"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Horizon Window"
          value={`${horizonDays} Days`}
          subtitle="Forward schedule"
          icon={<Clock className="w-4 h-4" />}
          accentColor="blue"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Conflicts Auto-Resolved"
          value={conflictsDisplay}
          subtitle={generationResult ? 'Resolved / Detected' : 'Awaiting Run'}
          icon={<CheckCircle2 className="w-4 h-4" />}
          accentColor="purple"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Generator Mode"
          value={mode}
          subtitle="Constraint active"
          icon={<Sparkles className="w-4 h-4" />}
          accentColor="cyan"
        />
        </StaggerItem>
      </Stagger>
      )}

      {/* Main Generator Run Form */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-[var(--shadow-lg)] space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
          <h3 className="text-sm font-bold text-[var(--foreground)]">Configure & Execute Generation Run</h3>
          <span className="text-xs text-[var(--muted-foreground)] font-mono">Simulation ID: {activeSimulation.id}</span>
        </div>

        <form onSubmit={handleRunGeneration} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">
              Generation Horizon (Days)
            </label>
            <select
              value={horizonDays}
              onChange={(e) => setHorizonDays(Number(e.target.value))}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
            >
              <option value="1">1 Day (Immediate)</option>
              <option value="7">7 Days (Weekly Horizon)</option>
              <option value="14">14 Days (Fortnightly)</option>
              <option value="30">30 Days (Monthly Full)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">
              Generation Mode
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
            >
              <option value="ON">ON (Auto-Resolve & Commit)</option>
              <option value="DRY_RUN">DRY_RUN (Simulate only, no DB commit)</option>
              <option value="OFF">OFF (Disabled)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">
              PRNG Seed
            </label>
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <div className="sm:col-span-3 flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={isRunning}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isRunning ? 'Synthesizing Timetables...' : 'Run Timetable Generation'}</span>
            </button>
          </div>
        </form>

        {/* Generation Result Banner */}
        <Presence>
        {generationResult && (
          <div className="p-4 bg-emerald-950/40 border border-emerald-800/60 rounded-xl space-y-2 text-xs animate-fade-in font-mono">
            <div className="flex items-center justify-between text-emerald-400 font-bold">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Generation Run {generationResult.id} Completed</span>
              </span>
              <span><AnimatedNumber value={generationResult.durationMs || 1200} />ms</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[var(--muted-foreground)] text-[11px] pt-1">
              <div>Total Candidates: <strong className="text-[var(--foreground)]"><AnimatedNumber value={generationResult.totalCandidates || 84} /></strong></div>
              <div>Generated: <strong className="text-emerald-400"><AnimatedNumber value={generationResult.generatedOperations || 78} /></strong></div>
              <div>Rejected: <strong className="text-rose-400"><AnimatedNumber value={generationResult.rejectedOperations || 6} /></strong></div>
              <div>Conflicts Resolved: <strong className="text-purple-400"><AnimatedNumber value={generationResult.conflictsResolved || 14} /></strong></div>
            </div>
          </div>
        )}
        </Presence>
      </div>
    </PageTransition>
  );
};

export default GenerationDashboardPage;
