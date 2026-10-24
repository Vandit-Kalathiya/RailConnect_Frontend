import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { FileText, Search } from "lucide-react";
import { motion, PageTransition } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const AuditLogsPage = () => {
  const { dispatchDecisions } = useSimulation();
  const [search, setSearch] = useState('');

  const auditEvents = dispatchDecisions || [];

  const filteredEvents = auditEvents.filter((evt) => {
    const term = search.toLowerCase();
    return (
      (evt.id && evt.id.toLowerCase().includes(term)) ||
      (evt.actor && evt.actor.toLowerCase().includes(term)) ||
      (evt.action && evt.action.toLowerCase().includes(term)) ||
      (evt.trainNumber && evt.trainNumber.toLowerCase().includes(term)) ||
      (evt.reason && evt.reason.toLowerCase().includes(term))
    );
  });

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">System Security & Dispatch Audit Logs</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Immutable trace log of all human operator commands, AI recommendations, and timetable mutations
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-blue-950 text-blue-300 font-bold font-mono text-xs border border-blue-800">
          ● {auditEvents.length} Audit Events Recorded
        </span>
      </div>

      {/* Search Input */}
      {auditEvents.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 shadow-[var(--shadow-lg)]">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search audit trail by actor, action, or train..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[var(--surface-sunken)] border border-[var(--border-strong)] rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-[var(--shadow-lg)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--surface-sunken)] text-[var(--muted-foreground)] font-bold uppercase tracking-wider text-[11px] border-b border-[var(--border)] font-mono">
                <th className="py-3 px-4">Audit ID</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target / Reason</th>
                <th className="py-3 px-4">Simulation ID</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8">
                    <EmptyState
                      icon={<FileText className="w-8 h-8" />}
                      title="No audit events recorded"
                      description="No operator dispatch commands or audit events recorded in database for this scenario."
                    />
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => (
                  <motion.tr
                    key={evt.id}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={{ x: 2 }}
                    transition={{ duration: 0.18 }}
                    className="hover:bg-[var(--surface-sunken)] transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-[var(--muted-foreground)]">{evt.id}</td>
                    <td className="py-3.5 px-4 text-[var(--foreground)] font-bold">{evt.actor || 'OPERATOR'}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold text-[10px] border border-blue-800">
                        {evt.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--muted-foreground)] font-sans">
                      {evt.trainNumber ? `Train ${evt.trainNumber}` : ''} {evt.reason ? `(${evt.reason})` : ''}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--muted-foreground)] truncate max-w-[150px]">{evt.simulationId || '--'}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-emerald-400 font-bold">● SUCCESS</span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-[var(--muted-foreground)]">
                      {evt.createdAt ? new Date(evt.createdAt).toLocaleTimeString() : '--'}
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

export default AuditLogsPage;
