import { useState } from 'react';
import { useSimulation } from "../../context/useSimulation.js";
import { SeverityBadge } from "../../components/common/StatusBadges.jsx";
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, MotionCard, motion } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const ConflictManagementPage = () => {
  const { conflicts, activeTrains } = useSimulation();
  const [selectedConflictChoice, setSelectedConflict] = useState(null);

  const selectedConflict = conflicts.find(conflict => conflict.id === selectedConflictChoice?.id) || conflicts[0] || null;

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
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Operational Conflict Intelligence & Visualizer</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Headway violations, track overlap detection, platform dwell contention, and resolution alternatives
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-amber-950/80 text-amber-300 font-bold font-mono text-xs border border-amber-800">
          {conflicts.length} Active Contention Points
        </span>
      </div>

      {conflicts.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-8 h-8" />}
          title="Zero Active Contention Points"
          description="All running train services are operating within safety headway buffers. No track overlaps or platform dwell conflicts detected in the simulation engine."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Conflict Cards List (5 cols) */}
          <Stagger stagger={0.03} className="lg:col-span-5 space-y-3">
            {conflicts.map((conf) => {
              const isSelected = selectedConflict?.conflictId === conf.conflictId;
              return (
              <StaggerItem key={conf.conflictId}>
                <MotionCard
                  onClick={() => setSelectedConflict(conf)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-blue-950/40 border-blue-500 shadow-lg shadow-blue-500/10'
                      : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--foreground)]">{conf.conflictId}</span>
                      <SeverityBadge severity={conf.severity} />
                    </div>
                    <span className="text-[10px] font-mono text-[var(--muted-foreground)]">{conf.type}</span>
                  </div>

                  <h4 className="text-sm font-bold text-[var(--foreground)]">{conf.sectionCode}</h4>
                  <p className="text-xs text-[var(--muted-foreground)] leading-snug">{conf.description}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border)] text-xs">
                    <span className="text-[var(--muted-foreground)] font-mono">
                      Train {conf.trainA?.trainNumber} vs {conf.trainB?.trainNumber}
                    </span>
                    <span className="text-blue-400 font-semibold flex items-center gap-1 text-[11px]">
                      <span>Inspect Graph</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </MotionCard>
              </StaggerItem>
              );
            })}
          </Stagger>

        {/* Right Column: Interactive Conflict Visualizer Diagram (7 cols) */}
        <div className="lg:col-span-7 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-5">
          {selectedConflict ? (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[var(--foreground)]">Conflict Topology & Resolution Simulator</h3>
                    <SeverityBadge severity={selectedConflict.severity} />
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] font-mono mt-0.5">
                    Section: {selectedConflict.sectionCode}
                  </p>
                </div>
              </div>

              {/* ASCII / Graphical Conflict Representation */}
              <div className="bg-[var(--surface-sunken)] p-6 rounded-2xl border border-[var(--border)] font-mono text-xs space-y-4">
                <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-widest font-bold">
                  Track Block Geometry & Collision Horizon
                </div>

                {/* Visual Track Lines */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-3">
                    <span className="w-24 text-blue-400 font-bold text-right shrink-0">
                      Train {selectedConflict.trainA?.trainNumber} (P1)
                    </span>
                    <div className="flex-1 h-0.5 bg-blue-500 relative">
                      <div className="absolute right-12 -top-2 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center text-[9px] text-white">
                        ▶
                      </div>
                    </div>
                  </div>

                  {/* Conflict Point */}
                  <div className="flex items-center justify-center py-2">
                    <motion.div animate={{ opacity: [1, 0.6, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="px-3 py-1 rounded-lg bg-rose-950/80 border border-rose-500/80 text-rose-300 font-bold text-xs flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                      <span>CONTENTION POINT: {selectedConflict.sectionCode}</span>
                    </motion.div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-24 text-purple-400 font-bold text-right shrink-0">
                      Train {selectedConflict.trainB?.trainNumber} (P3)
                    </span>
                    <div className="flex-1 h-0.5 bg-purple-500 relative">
                      <div className="absolute left-16 -top-2 w-4 h-4 rounded-full bg-purple-500 flex items-center justify-center text-[9px] text-white">
                        ▶
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Proposed Resolution Strategy */}
              <div className="bg-blue-950/30 border border-blue-800/60 p-4 rounded-xl space-y-2 text-xs">
                <div className="flex items-center gap-2 text-blue-300 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>AI Recommended Dispatch Strategy</span>
                </div>
                <p className="text-[var(--foreground)]">{selectedConflict.recommendedAction}</p>
                <div className="pt-2 text-[11px] text-[var(--muted-foreground)] flex items-center justify-between">
                  <span>Predicted Network Delay: <strong className="text-emerald-400 font-mono">+4m</strong></span>
                  <span>Confidence: <strong className="text-blue-400 font-mono">94%</strong></span>
                </div>
              </div>

              {/* Immediate Resolution Action Triggers */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    const train = activeTrains.find((t) => t.trainNumber === selectedConflict.trainB?.trainNumber);
                    if (train) openAction('HOLD', train);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-md"
                >
                  Hold Train {selectedConflict.trainB?.trainNumber}
                </button>
                <button
                  onClick={() => {
                    const train = activeTrains.find((t) => t.trainNumber === selectedConflict.trainA?.trainNumber);
                    if (train) openAction('PRIORITY', train);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-md"
                >
                  Clear Signal for {selectedConflict.trainA?.trainNumber}
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-[var(--muted-foreground)] text-center py-12">Select a conflict to inspect details</p>
          )}
        </div>
      </div>
    )}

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

export default ConflictManagementPage;
