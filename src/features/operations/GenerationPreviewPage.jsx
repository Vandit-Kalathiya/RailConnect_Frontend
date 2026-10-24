import { useState } from "react";
import { Layers, ArrowLeft, Check } from "lucide-react";
import { motion, PageTransition } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const GenerationPreviewPage = ({ onNavigateTab }) => {
  const [candidates] = useState([]);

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
              <Layers className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-extrabold text-[var(--foreground)]">Timetable Dry-Run Candidate Preview</h2>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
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
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-[var(--shadow-lg)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--surface-sunken)] text-[var(--muted-foreground)] font-bold uppercase tracking-wider text-[11px] border-b border-[var(--border)]">
                <th className="py-3 px-4">Candidate ID</th>
                <th className="py-3 px-4">Train Details</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Coaches / Capacity</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Conflict Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono">
              {candidates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8">
                    <EmptyState
                      icon={<Layers className="w-8 h-8" />}
                      title="No candidates staged"
                      description="No dry-run candidates currently staged. Run timetable generation with DRY_RUN mode to preview paths."
                    />
                  </td>
                </tr>
              ) : (
                candidates.map((c) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={{ x: 2 }}
                    transition={{ duration: 0.18 }}
                    className="hover:bg-[var(--surface-sunken)] transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-[var(--muted-foreground)]">{c.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[var(--foreground)] text-xs">{c.trainNumber} - {c.trainName}</div>
                      <div className="text-[10px] text-[var(--muted-foreground)]">{c.trainType}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--foreground)]">{c.route}</td>
                    <td className="py-3.5 px-4 text-[var(--muted-foreground)]">
                      <div>{c.coaches} Coaches</div>
                      <div className="text-[10px] text-[var(--muted-foreground)]">{c.berths} Berths</div>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--muted-foreground)]">
                      <div>Dep: {c.departureTime}</div>
                      <div className="text-[10px] text-[var(--muted-foreground)]">Arr: {c.arrivalTime}</div>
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
                      <p className="text-[10px] text-[var(--muted-foreground)] font-sans mt-0.5">{c.conflictDetails}</p>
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

export default GenerationPreviewPage;
