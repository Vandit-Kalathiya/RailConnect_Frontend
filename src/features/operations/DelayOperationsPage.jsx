import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { DelayBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { TrendingDown, Clock, Play, Activity } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, MotionCard, AnimatedNumber } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const DelayOperationsPage = ({ onNavigateTab, onSelectTrain }) => {
  const { activeTrains, injectDelay, setSelectedTrain } = useSimulation();

  const [selectedTrainOpId, setSelectedTrainOpId] = useState(activeTrains[0]?.trainOperationId || '');
  const [delayDuration, setDelayDuration] = useState(10);
  const [delayCause, setDelayCause] = useState('SIGNAL_FAILURE');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const delayedTrains = activeTrains.filter((t) => t.delayMinutes > 0);

  const handleInjectDelay = async (e) => {
    e.preventDefault();
    if (!selectedTrainOpId) return;
    setIsSubmitting(true);
    try {
      await injectDelay(selectedTrainOpId, delayDuration, delayCause);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrainClick = (train) => {
    setSelectedTrain(train);
    if (onSelectTrain) onSelectTrain(train);
    if (onNavigateTab) onNavigateTab('TRAIN_DETAIL');
  };

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-rose-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Delay Operations & Disruption Injection Studio</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Real-time delay tracking, cascading propagation analysis, and what-if disruption simulation
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1 rounded-xl bg-rose-950/80 text-rose-300 font-bold border border-rose-800">
            <AnimatedNumber value={delayedTrains.length} /> Delayed Trains
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Disruption / Delay Injection Studio (5 cols) */}
        <div className="lg:col-span-5 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
            <Clock className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-[var(--foreground)]">Simulate Disruption (Delay Injection)</h3>
          </div>

          <form onSubmit={handleInjectDelay} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5">
                Target Train Operation
              </label>
              <select
                value={selectedTrainOpId}
                onChange={(e) => setSelectedTrainOpId(e.target.value)}
                className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
              >
                {activeTrains.map((t) => (
                  <option key={t.trainOperationId} value={t.trainOperationId}>
                    {t.trainNumber} - {t.trainName} ({t.currentStationCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5">
                Delay Duration (Minutes): <span className="font-mono text-amber-400 font-bold">+{delayDuration}m</span>
              </label>
              <input
                type="range"
                min="2"
                max="60"
                step="2"
                value={delayDuration}
                onChange={(e) => setDelayDuration(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-[var(--muted-foreground)] mt-1">
                <span>+2m (Minor)</span>
                <span>+30m</span>
                <span>+60m (Severe)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5">
                Root Disruption Cause
              </label>
              <select
                value={delayCause}
                onChange={(e) => setDelayCause(e.target.value)}
                className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
              >
                <option value="SIGNAL_FAILURE">Signal Interlocking Glitch</option>
                <option value="TRACK_MAINTENANCE">Emergency Track Caution Order</option>
                <option value="LOCOMOTIVE_FAULT">Locomotive Traction Issue</option>
                <option value="WEATHER">Monsoon Track Waterlogging</option>
                <option value="OVERCROWDING">Excessive Platform Boarding Dwell</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isSubmitting ? 'Injecting Disruption...' : 'Inject Delay into Simulation'}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Delayed Trains Active Roster (7 cols) */}
        <div className="lg:col-span-7 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold text-[var(--foreground)]">Active Delayed Trains Roster</h3>
            </div>
            <span className="text-xs font-mono text-[var(--muted-foreground)]">
              <AnimatedNumber value={delayedTrains.length} /> Disrupted Runs
            </span>
          </div>

          {delayedTrains.length === 0 ? (
            <EmptyState
              icon={<Activity className="w-8 h-8" />}
              title="All trains on schedule"
              description="All active trains are currently within schedule. Use the disruption studio on the left to test delay propagation."
            />
          ) : (
          <Stagger stagger={0.03} className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {delayedTrains.map((train) => (
              <StaggerItem key={train.trainOperationId}>
              <MotionCard
                onClick={() => handleTrainClick(train)}
                className="p-3 bg-[var(--surface-sunken)] border border-[var(--border)] rounded-xl flex items-center justify-between gap-3 hover:border-[var(--border-strong)] hover:bg-[var(--surface-raised)] transition-colors cursor-pointer"
              >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[var(--secondary)] flex items-center justify-center text-blue-400 font-mono text-xs font-bold shrink-0">
                      {train.trainNumber.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-[var(--foreground)]">{train.trainNumber}</span>
                        <PriorityBadge priority={train.currentPriority} />
                      </div>
                      <p className="text-[11px] text-[var(--muted-foreground)] truncate max-w-xs">{train.trainName}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-right">
                    <span className="text-[10px] font-mono text-[var(--muted-foreground)]">{train.currentStationCode}</span>
                    <DelayBadge minutes={train.delayMinutes} />
                  </div>
                </MotionCard>
              </StaggerItem>
            ))}
          </Stagger>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

export default DelayOperationsPage;
