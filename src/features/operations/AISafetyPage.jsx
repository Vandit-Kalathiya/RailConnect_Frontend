
import { useSimulation } from "../../context/useSimulation.js";
import { ShieldAlert, ShieldCheck, ArrowLeft } from "lucide-react";
import { PageTransition, Stagger, StaggerItem } from '../../components/ui/Motion.jsx';

export const AISafetyPage = ({ onNavigateTab }) => {
  const { aiSafeMode, toggleAISafeMode } = useSimulation();

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab && onNavigateTab('AI_OPS')}
            className="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            title="Back to AI Operations"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-extrabold text-[var(--foreground)]">AI Autonomy Safety & Emergency Pause Guardrails</h2>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Human-in-the-loop verification rules, safety boundaries, and autonomy freeze controls
            </p>
          </div>
        </div>

        <button
          onClick={toggleAISafeMode}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-md ${
            aiSafeMode
              ? 'bg-amber-600 hover:bg-amber-500 text-slate-950 ring-4 ring-amber-500/30'
              : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
          }`}
        >
          {aiSafeMode ? (
            <>
              <ShieldCheck className="w-4 h-4 text-slate-950" />
              <span>Resume AI Autonomy</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-4 h-4 text-[var(--foreground)]" />
              <span>Freeze AI Autonomy (Safe Mode)</span>
            </>
          )}
        </button>
      </div>

      {/* Safety Status Banner */}
      <div className={`p-5 rounded-2xl border space-y-2 ${
        aiSafeMode
          ? 'bg-amber-950/40 border-amber-500/80 text-amber-200'
          : 'bg-emerald-950/40 border-emerald-500/80 text-emerald-200'
      }`}>
        <div className="flex items-center gap-2 font-bold text-sm">
          {aiSafeMode ? <ShieldAlert className="w-5 h-5 text-amber-400" /> : <ShieldCheck className="w-5 h-5 text-emerald-400" />}
          <span>{aiSafeMode ? 'AI AUTONOMY IS CURRENTLY PAUSED' : 'AI AUTONOMOUS DISPATCH ADVISORY IS ACTIVE'}</span>
        </div>
        <p className="text-xs text-[var(--muted-foreground)]">
          {aiSafeMode
            ? 'All AI-generated recommendations are queued for manual operator review. No holds, releases, or route changes will be automatically executed without human sign-off.'
            : 'AI suggestions operate in advisory mode. Confidence thresholds > 95% trigger high-priority recommendations.'}
        </p>
      </div>

      {/* Autopilot Guardrail Rules */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
        <h3 className="text-sm font-bold text-[var(--foreground)]">Autonomous Dispatch Safety Rules</h3>

        <Stagger stagger={0.03} className="space-y-2.5 text-xs font-mono">
          <StaggerItem className="p-3 bg-[var(--surface-sunken)] rounded-xl border border-[var(--border)] flex items-center justify-between">
            <div>
              <span className="text-[var(--foreground)] font-bold block">RULE 1: High Priority Non-Preemption</span>
              <span className="text-[var(--muted-foreground)] text-[11px]">Rajdhani & Vande Bharat (Priority 1) trains shall never be delayed by more than 3 minutes autonomously.</span>
            </div>
            <span className="text-emerald-400 font-bold">ENFORCED</span>
          </StaggerItem>

          <StaggerItem className="p-3 bg-[var(--surface-sunken)] rounded-xl border border-[var(--border)] flex items-center justify-between">
            <div>
              <span className="text-[var(--foreground)] font-bold block">RULE 2: Max Autonomous Hold Cap</span>
              <span className="text-[var(--muted-foreground)] text-[11px]">No freight or passenger train can be held on loop lines for longer than 600 seconds without human approval.</span>
            </div>
            <span className="text-emerald-400 font-bold">ENFORCED</span>
          </StaggerItem>

          <StaggerItem className="p-3 bg-[var(--surface-sunken)] rounded-xl border border-[var(--border)] flex items-center justify-between">
            <div>
              <span className="text-[var(--foreground)] font-bold block">RULE 3: Double Interlocking Confirmation</span>
              <span className="text-[var(--muted-foreground)] text-[11px]">Platform reassignments verify route locking against station electronic interlocking simulator.</span>
            </div>
            <span className="text-emerald-400 font-bold">ENFORCED</span>
          </StaggerItem>
        </Stagger>
      </div>
    </PageTransition>
  );
};

export default AISafetyPage;
