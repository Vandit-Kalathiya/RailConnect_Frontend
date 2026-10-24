
import { useSimulation } from "../../context/useSimulation.js";
import { SeverityBadge } from '../../components/common/StatusBadges.jsx';
import { Sparkles, ShieldAlert, CheckCircle2, XCircle, Brain, Clock, History, ArrowRight, ShieldCheck } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, MotionCard, AnimatedNumber, motion } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const AIControlCenterPage = ({ onNavigateTab }) => {
  const {
    aiRecommendations,
    approveAIRecommendation,
    rejectAIRecommendation,
    aiSafeMode,
    toggleAISafeMode
  } = useSimulation();

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Top Header Card */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">AI Operations Center & Recommendation Queue</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Real-time LLM-assisted dispatch suggestions, Qdrant RAG precedent retrieval, and safe autonomy guardrails
          </p>
        </div>

        {/* AI Safe Mode / Emergency Pause Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleAISafeMode}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-md ${
              aiSafeMode
                ? 'bg-amber-600 hover:bg-amber-500 text-slate-950 ring-4 ring-amber-500/30'
                : 'bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--muted-foreground)] border border-[var(--border-strong)]'
            }`}
          >
            {aiSafeMode ? (
              <>
                <ShieldAlert className="w-4 h-4 text-slate-950" />
                <span>AI AUTONOMY PAUSED</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>AI AUTONOMY ACTIVE</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Prominent Safe Mode Alert Banner if active */}
      {aiSafeMode && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          role="status"
          className="p-4 bg-amber-950/60 border-2 border-amber-500/80 rounded-2xl text-xs space-y-1"
        >
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span className="text-sm">AI SAFE MODE ACTIVE — AUTONOMOUS DISPATCH FROZEN</span>
          </div>
          <p className="text-[var(--foreground)] pl-7">
            All AI-proposed speed regulations, loop line holds, and platform reassignment actions require explicit human operator confirmation before execution.
          </p>
        </motion.div>
      )}

      {/* AI Recommendation Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-[var(--foreground)]">Active Recommendations (<AnimatedNumber value={aiRecommendations.length} />)</h3>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('AI_DECISIONS')}
            className="text-xs text-blue-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
          >
            <span>Inspect Vector RAG Precedents</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {aiRecommendations.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-8 h-8" />}
            title="AI Recommendation Queue is Clear"
            description="No active AI intervention recommendations pending. Autonomous dispatcher will propose regulation plans if network contentions occur."
          />
        ) : (
          <Stagger stagger={0.03} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiRecommendations.map((rec) => (
              <StaggerItem key={rec.id}>
              <MotionCard
                className={`p-5 rounded-2xl border transition-all space-y-4 shadow-[var(--shadow-lg)] h-full ${
                  rec.status === 'APPROVED'
                    ? 'bg-emerald-950/30 border-emerald-800/80'
                    : rec.status === 'REJECTED'
                    ? 'bg-[var(--card)] border-[var(--border)] opacity-60'
                    : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--foreground)]">{rec.id}</span>
                    <SeverityBadge severity={rec.severity} />
                    <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-mono text-[10px] font-bold border border-blue-800">
                      {Math.round(rec.confidence * 100)}% CONFIDENCE
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold uppercase ${
                    rec.status === 'APPROVED' ? 'text-emerald-400' :
                    rec.status === 'REJECTED' ? 'text-rose-400' : 'text-amber-400'
                  }`}>
                    ● {rec.status}
                  </span>
                </div>

                {/* Title & Summary */}
                <div>
                  <h4 className="text-sm font-bold text-[var(--foreground)]">{rec.title}</h4>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1 leading-snug">{rec.summary}</p>
                </div>

                {/* Impact & Evidence */}
                <div className="p-3 bg-[var(--surface-sunken)] rounded-xl border border-[var(--border)] space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span className="text-[var(--muted-foreground)]">
                      <strong className="text-[var(--foreground)]">Expected Impact: </strong>
                      {rec.expectedImpact}
                    </span>
                  </div>

                  <div className="flex items-start gap-2 pt-1 border-t border-[var(--border)]">
                    <History className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                    <span className="text-[var(--muted-foreground)]">
                      <strong className="text-[var(--foreground)]">Historical Precedent: </strong>
                      {rec.evidence}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                {rec.status === 'PENDING' && (
                  <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--border)]">
                    <button
                      onClick={() => rejectAIRecommendation(rec.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-rose-400 font-semibold text-xs transition-colors cursor-pointer border border-[var(--border-strong)] flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>

                    <button
                      onClick={() => approveAIRecommendation(rec.id)}
                      className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve & Dispatch</span>
                    </button>
                  </div>
                )}
              </MotionCard>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </PageTransition>
  );
};

export default AIControlCenterPage;
