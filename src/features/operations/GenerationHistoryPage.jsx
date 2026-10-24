import { useState } from "react";
import { History, ArrowLeft } from "lucide-react";
import { motion, PageTransition } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const GenerationHistoryPage = ({ onNavigateTab }) => {
  const [history] = useState([]);

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab && onNavigateTab('GENERATION_DASHBOARD')}
            className="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            title="Back to Generation Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-extrabold text-[var(--foreground)]">Generation Run History & Execution Logs</h2>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Historical record of synthesized timetables, candidate rejection rates, and resolution metrics
            </p>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-[var(--shadow-lg)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--surface-sunken)] text-[var(--muted-foreground)] font-bold uppercase tracking-wider text-[11px] border-b border-[var(--border)] font-mono">
                <th className="py-3 px-4">Run ID</th>
                <th className="py-3 px-4">Horizon</th>
                <th className="py-3 px-4">Mode & Seed</th>
                <th className="py-3 px-4">Candidates Synthesized</th>
                <th className="py-3 px-4">Conflicts Auto-Resolved</th>
                <th className="py-3 px-4">Execution Time</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8">
                    <EmptyState
                      icon={<History className="w-8 h-8" />}
                      title="No generation runs yet"
                      description="No timetable generation runs have been executed for this scenario yet. Trigger timetable generation from the Generation Dashboard."
                    />
                  </td>
                </tr>
              ) : (
                history.map((h) => (
                  <motion.tr
                    key={h.id}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={{ x: 2 }}
                    transition={{ duration: 0.18 }}
                    className="hover:bg-[var(--surface-sunken)] transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-[var(--foreground)]">{h.id}</td>
                    <td className="py-3.5 px-4 text-[var(--muted-foreground)]">{h.horizonDays} Days</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold text-[10px] border border-blue-800">
                        {h.mode}
                      </span>
                      <span className="text-[var(--muted-foreground)] ml-2 text-[10px]">Seed: {h.seed}</span>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--muted-foreground)]">
                      <strong className="text-emerald-400">{h.generatedCount}</strong> / {h.totalCandidates}
                      <span className="text-rose-400 ml-2 text-[10px]">({h.rejectedCount} rej)</span>
                    </td>
                    <td className="py-3.5 px-4 text-purple-300 font-bold">
                      {h.conflictsResolved} Resolved
                    </td>
                    <td className="py-3.5 px-4 text-[var(--muted-foreground)]">{h.durationMs}ms</td>
                    <td className="py-3.5 px-4 text-right text-[var(--muted-foreground)]">
                      {new Date(h.timestamp).toLocaleDateString()} {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageTransition>
  );
};

export default GenerationHistoryPage;
