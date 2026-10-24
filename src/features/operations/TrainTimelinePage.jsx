
import { useSimulation } from "../../context/useSimulation.js";
import { CORRIDOR_STATIONS } from "../../context/simulationModel.js";
import { TrainStateBadge, DelayBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { CalendarClock, ArrowLeft, CheckCircle2, Circle, Train } from "lucide-react";
import { motion, PageTransition } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const TrainTimelinePage = ({ onNavigateTab }) => {
  const { selectedTrain } = useSimulation();

  if (!selectedTrain) {
    return (
      <EmptyState
        icon={<Train className="w-8 h-8" />}
        title="No Train Selected"
        description="Please select a train from the Fleet Monitor or Live Operations view."
        actionText="Open Train Fleet"
        onAction={() => onNavigateTab && onNavigateTab('TRAINS')}
      />
    );
  }

  // Find index of current station
  const currentStnIdx = CORRIDOR_STATIONS.findIndex(
    (s) => s.code === selectedTrain.currentStationCode
  );

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab && onNavigateTab('TRAIN_DETAIL')}
            className="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--secondary-hover)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            title="Back to Details"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-[var(--foreground)] font-mono">{selectedTrain.trainNumber}</h2>
              <span className="text-sm font-bold text-[var(--muted-foreground)]">{selectedTrain.trainName}</span>
              <PriorityBadge priority={selectedTrain.currentPriority} />
            </div>
            <p className="text-xs text-[var(--muted-foreground)] font-mono mt-0.5">
              Live Interactive Station Timeline & Corridor Halts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <TrainStateBadge state={selectedTrain.state} />
          <DelayBadge minutes={selectedTrain.delayMinutes} />
        </div>
      </div>

      {/* Timeline Card */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-[var(--shadow-lg)] space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-[var(--foreground)]">Route Station Trajectory (ADI — MMCT)</h3>
          </div>
          <span className="text-xs font-mono text-[var(--muted-foreground)]">Total Distance: 493 KM</span>
        </div>

        {/* Vertical Stepper Timeline */}
        <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--secondary)]">
          {CORRIDOR_STATIONS.map((stn, idx) => {
            const isPassed = currentStnIdx > idx;
            const isCurrent = currentStnIdx === idx;


            return (
              <motion.div
                key={stn.code}
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.28, delay: 0 }}
                className="relative flex items-start gap-4"
              >
                {/* Timeline Node Marker */}
                <motion.div
                  animate={isCurrent ? { scale: [1, 1.12, 1] } : undefined}
                  transition={isCurrent ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : undefined}
                  className={`absolute -left-6 sm:-left-8 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                    isPassed
                      ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                      : isCurrent
                      ? 'bg-blue-600 border-white ring-4 ring-blue-500/40 text-white'
                      : 'bg-[var(--card)] border-[var(--border-strong)] text-[var(--muted-foreground)]'
                  }`}
                >
                  {isPassed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : isCurrent ? (
                    <Train className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-2.5 h-2.5" />
                  )}
                </motion.div>

                {/* Station Box */}
                <div
                  className={`flex-1 p-4 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-blue-950/40 border-blue-500/60 shadow-lg shadow-blue-500/5'
                      : isPassed
                      ? 'bg-[var(--surface-sunken)] border-[var(--border)]'
                      : 'bg-[var(--surface-sunken)] border-[var(--border)] opacity-70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border-strong)]">
                        {stn.code}
                      </span>
                      <h4 className="text-sm font-bold text-[var(--foreground)]">{stn.name}</h4>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono">
                      <span className="text-[var(--muted-foreground)]">{stn.km} km</span>
                      <span className="text-[var(--muted-foreground)] font-medium">Plat {stn.platforms}</span>
                      {isCurrent && (
                        <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px]">
                          CURRENT DWELL / SECTION
                        </motion.span>
                      )}
                      {isPassed && (
                        <span className="text-emerald-400 text-[11px] font-bold">● DEPARTED</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
};

export default TrainTimelinePage;
