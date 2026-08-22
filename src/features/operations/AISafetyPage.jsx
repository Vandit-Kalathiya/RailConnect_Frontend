import React from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { ShieldAlert, ShieldCheck, CheckCircle2, AlertTriangle, ArrowLeft, Sliders, Lock } from 'lucide-react';

export const AISafetyPage = ({ onNavigateTab }) => {
  const { aiSafeMode, toggleAISafeMode } = useSimulation();

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab && onNavigateTab('AI_OPS')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Back to AI Operations"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-extrabold text-white">AI Autonomy Safety & Emergency Pause Guardrails</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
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
              <ShieldAlert className="w-4 h-4 text-white" />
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
        <p className="text-xs text-slate-300">
          {aiSafeMode
            ? 'All AI-generated recommendations are queued for manual operator review. No holds, releases, or route changes will be automatically executed without human sign-off.'
            : 'AI suggestions operate in advisory mode. Confidence thresholds > 95% trigger high-priority recommendations.'}
        </p>
      </div>

      {/* Autopilot Guardrail Rules */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white">Autonomous Dispatch Safety Rules</h3>

        <div className="space-y-2.5 text-xs font-mono">
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">RULE 1: High Priority Non-Preemption</span>
              <span className="text-slate-400 text-[11px]">Rajdhani & Vande Bharat (Priority 1) trains shall never be delayed by more than 3 minutes autonomously.</span>
            </div>
            <span className="text-emerald-400 font-bold">ENFORCED</span>
          </div>

          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">RULE 2: Max Autonomous Hold Cap</span>
              <span className="text-slate-400 text-[11px]">No freight or passenger train can be held on loop lines for longer than 600 seconds without human approval.</span>
            </div>
            <span className="text-emerald-400 font-bold">ENFORCED</span>
          </div>

          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">RULE 3: Double Interlocking Confirmation</span>
              <span className="text-slate-400 text-[11px]">Platform reassignments verify route locking against station electronic interlocking simulator.</span>
            </div>
            <span className="text-emerald-400 font-bold">ENFORCED</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISafetyPage;
