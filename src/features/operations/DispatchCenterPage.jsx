import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { SeverityBadge } from "../../components/common/StatusBadges.jsx";
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { Sliders, AlertTriangle, History } from "lucide-react";
import { motion, PageTransition, Stagger, StaggerItem } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const DispatchCenterPage = ({ onNavigateTab }) => {
  const {
    activeTrains,
    conflicts,
    dispatchDecisions
  } = useSimulation();

  const [modalAction, setModalAction] = useState(null);
  const [targetTrain, setTargetTrain] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openAction = (action, train) => {
    setTargetTrain(train);
    setModalAction(action);
    setIsModalOpen(true);
  };


  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Central Dispatch & Operational Control Center</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Manual regulation, track priority overrides, emergency holds, and resolution actions
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1 rounded-xl bg-amber-950/80 text-amber-300 font-bold border border-amber-800">
            {conflicts.length} Active Conflicts
          </span>
          <span className="px-3 py-1 rounded-xl bg-[var(--card)] text-[var(--muted-foreground)] border border-[var(--border)]">
            {activeTrains.filter((t) => t.state === 'HELD').length} Held Trains
          </span>
        </div>
      </div>

      {/* Grid: Active Conflicts Resolution Strip */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-[var(--foreground)]">Conflict Resolution Queue</h3>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('CONFLICTS')}
            className="text-xs text-blue-400 hover:underline font-semibold cursor-pointer"
          >
            Open Interactive Conflict Graph
          </button>
        </div>

        <Stagger stagger={0.03} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {conflicts.length === 0 ? (
            <div className="md:col-span-2">
              <EmptyState
                icon={<AlertTriangle className="w-8 h-8" />}
                title="No conflicts queued"
                description="The conflict resolution queue is empty. All running services are within safe headway tolerances."
              />
            </div>
          ) : conflicts.map((conf) => (
            <StaggerItem key={conf.conflictId}>
            <div
              key={conf.conflictId}
              className="p-4 bg-[var(--surface-sunken)] border border-[var(--border)] rounded-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--foreground)]">{conf.conflictId}</span>
                  <SeverityBadge severity={conf.severity} />
                </div>
                <span className="text-[11px] font-mono text-[var(--muted-foreground)]">{conf.sectionCode}</span>
              </div>

              <p className="text-xs text-[var(--foreground)]">{conf.description}</p>

              <div className="p-2.5 rounded-lg bg-blue-950/40 border border-blue-800/60 text-xs text-blue-200">
                <strong className="text-blue-300 block mb-0.5">Recommended Resolution:</strong>
                {conf.recommendedAction}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
                <button
                  onClick={() => {
                    const train = activeTrains.find((t) => t.trainNumber === conf.trainB?.trainNumber);
                    if (train) openAction('HOLD', train);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Hold Train {conf.trainB?.trainNumber}
                </button>
                <button
                  onClick={() => {
                    const train = activeTrains.find((t) => t.trainNumber === conf.trainA?.trainNumber);
                    if (train) openAction('PRIORITY', train);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Prioritize {conf.trainA?.trainNumber}
                </button>
              </div>
            </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      {/* Dispatch Decisions History Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-[var(--foreground)]">Dispatch Decision Trail & Audit Log</h3>
          </div>
          <span className="text-xs font-mono text-[var(--muted-foreground)]">
            {dispatchDecisions.length} Decisions Executed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[var(--muted-foreground)] font-mono uppercase text-[10px] border-b border-[var(--border)] bg-[var(--surface-sunken)]">
                <th className="py-2.5 px-3">Decision ID</th>
                <th className="py-2.5 px-3">Train Number</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Reasoning / Justification</th>
                <th className="py-2.5 px-3">Dispatched By</th>
                <th className="py-2.5 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono">
              {dispatchDecisions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8">
                    <EmptyState
                      icon={<History className="w-8 h-8" />}
                      title="No dispatch decisions yet"
                      description="Dispatcher hold, release, priority and platform actions will appear here once executed."
                    />
                  </td>
                </tr>
              )}
              {dispatchDecisions.map((d) => (
                <motion.tr
                  key={d.id}
                  initial={{ opacity: 0, y: 6 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ x: 2 }}
                  transition={{ duration: 0.18 }}
                  className="hover:bg-[var(--surface-sunken)]"
                >
                  <td className="py-2.5 px-3 font-bold text-[var(--muted-foreground)]">{d.id}</td>
                  <td className="py-2.5 px-3 text-[var(--foreground)] font-bold">{d.trainNumber || '12951'}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold border border-blue-800">
                      {d.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[var(--muted-foreground)] max-w-xs truncate">{d.reason}</td>
                  <td className="py-2.5 px-3 text-[var(--muted-foreground)]">{d.actor || 'OPERATOR'}</td>
                  <td className="py-2.5 px-3 text-right text-[var(--muted-foreground)]">
                    {new Date(d.createdAt).toLocaleTimeString()}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Dialog */}
      <DispatchActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        actionType={modalAction}
        train={targetTrain}
      />
    </PageTransition>
  );
};

export default DispatchCenterPage;
