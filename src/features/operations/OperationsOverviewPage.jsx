
import { useSimulation } from "../../context/useSimulation.js";
import { MetricCard } from '../../components/common/MetricCard.jsx';
import { LinearRailwayVisualizer } from '../../components/visualizers/LinearRailwayVisualizer.jsx';
import { TrainStateBadge, DelayBadge, SeverityBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { Train, Clock, AlertTriangle, Activity, TrendingDown, ShieldAlert, ArrowRight, Radio } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, MotionCard, motion } from '../../components/ui/Motion.jsx';

export const OperationsOverviewPage = ({ onNavigateTab, onSelectTrain }) => {
  const {
    activeTrains,
    conflicts,
    setSelectedTrain
  } = useSimulation();

  const totalTrains = activeTrains.length;
  const runningTrains = activeTrains.filter((t) => t.state === 'RUNNING').length;
  const delayedTrains = activeTrains.filter((t) => t.delayMinutes > 0).length;
  const heldTrains = activeTrains.filter((t) => t.state === 'HELD').length;
  activeTrains.filter((t) => t.state === 'APPROACHING_STATION').length;
  const averageDelay = Math.round(
    activeTrains.reduce((acc, t) => acc + (t.delayMinutes || 0), 0) / (totalTrains || 1)
  );

  const handleTrainClick = (train) => {
    setSelectedTrain(train);
    if (onSelectTrain) onSelectTrain(train);
    if (onNavigateTab) onNavigateTab('TRAIN_DETAIL');
  };

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Top Section: Overview Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[var(--card)] border border-[var(--border)] p-4 rounded-2xl shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <motion.span animate={{ opacity: [1, 0.45, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)] tracking-tight">
              Network Operations & Fleet Command Overview
            </h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Active monitoring on Western Railway High-Density Corridor (Ahmedabad — Mumbai Central)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab && onNavigateTab('LIVE_OPS')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Open Live Operations Track</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <Stagger stagger={0.03} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StaggerItem>
        <MetricCard
          title="Monitored Trains"
          value={totalTrains}
          subtitle="Active fleet"
          icon={<Train className="w-4 h-4" />}
          accentColor="blue"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Running On-Track"
          value={runningTrains}
          subtitle="Clear signals"
          icon={<Activity className="w-4 h-4" />}
          accentColor="emerald"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Delayed Trains"
          value={delayedTrains}
          subtitle="Above threshold"
          icon={<TrendingDown className="w-4 h-4" />}
          accentColor="amber"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Held Operations"
          value={heldTrains}
          subtitle="Dispatcher hold"
          icon={<AlertTriangle className="w-4 h-4" />}
          accentColor="rose"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Active Conflicts"
          value={conflicts.length}
          subtitle="Headway / Platform"
          icon={<ShieldAlert className="w-4 h-4" />}
          accentColor={conflicts.length > 0 ? 'rose' : 'blue'}
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Average Delay"
          value={`+${averageDelay}m`}
          subtitle="Corridor average"
          icon={<Clock className="w-4 h-4" />}
          accentColor="purple"
        />
        </StaggerItem>
      </Stagger>

      {/* Linear Corridor Preview */}
      <LinearRailwayVisualizer onSelectTrain={handleTrainClick} />

      {/* Two Column Grid: Active Conflicts + Fleet Disruption Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Active Operational Conflicts */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-[var(--shadow-lg)]">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-[var(--foreground)]">Active Operational Conflicts ({conflicts.length})</h3>
            </div>
            <button
              onClick={() => onNavigateTab && onNavigateTab('CONFLICTS')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Conflict Graph</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <Stagger stagger={0.03} className="space-y-2.5">
            {conflicts.length === 0 ? (
              <div className="p-8 text-center bg-[var(--surface-sunken)] rounded-xl border border-[var(--border)]">
                <p className="text-xs font-semibold text-emerald-400">No active conflicts detected</p>
                <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5">All route interlockings and headway buffers are within safe tolerances.</p>
              </div>
            ) : (
              conflicts.map((conf) => (
                <StaggerItem key={conf.conflictId}>
                <MotionCard
                  className="p-3 bg-[var(--card)] border border-[var(--border)] rounded-xl space-y-2 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--foreground)]">{conf.conflictId}</span>
                      <SeverityBadge severity={conf.severity} />
                    </div>
                    <span className="text-[10px] font-mono text-[var(--muted-foreground)]">{conf.sectionCode}</span>
                  </div>

                  <p className="text-xs text-[var(--muted-foreground)] leading-snug">{conf.description}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[11px]">
                    <span className="text-[var(--muted-foreground)]">
                      Involved: <strong className="text-[var(--foreground)] font-mono">{conf.trainA?.trainNumber}</strong> vs <strong className="text-[var(--foreground)] font-mono">{conf.trainB?.trainNumber}</strong>
                    </span>
                    <button
                      onClick={() => onNavigateTab && onNavigateTab('DISPATCH_CENTER')}
                      className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[10px] transition-colors cursor-pointer"
                    >
                      Resolve in Dispatch
                    </button>
                  </div>
                </MotionCard>
                </StaggerItem>
              ))
            )}
          </Stagger>
        </div>

        {/* Right Column: High Priority & Delayed Trains Watchlist */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-[var(--shadow-lg)]">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Train className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-[var(--foreground)]">Critical Fleet Watchlist</h3>
            </div>
            <button
              onClick={() => onNavigateTab && onNavigateTab('TRAINS')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({activeTrains.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <Stagger stagger={0.03} className="space-y-2">
            {activeTrains.slice(0, 5).map((train) => (
              <StaggerItem key={train.trainOperationId}>
              <MotionCard
                onClick={() => handleTrainClick(train)}
                className="p-2.5 bg-[var(--card)] border border-[var(--border)] rounded-xl flex items-center justify-between gap-3 hover:border-[var(--border-strong)] hover:bg-[var(--surface-sunken)] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[var(--secondary)] flex items-center justify-center text-blue-400 shrink-0 font-bold font-mono text-xs">
                    {train.currentStationCode}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-extrabold text-[var(--foreground)]">{train.trainNumber}</span>
                      <PriorityBadge priority={train.currentPriority} />
                    </div>
                    <p className="text-[11px] text-[var(--muted-foreground)] truncate max-w-xs">{train.trainName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-right">
                  <div className="hidden sm:block">
                    <span className="font-mono text-xs text-[var(--muted-foreground)] block leading-none">
                      {Math.round(train.currentSpeedKmh)} km/h
                    </span>
                    <span className="text-[9px] text-[var(--muted-foreground)] font-mono block mt-0.5">
                      Next: {train.nextStationCode}
                    </span>
                  </div>
                  <TrainStateBadge state={train.state} />
                  <DelayBadge minutes={train.delayMinutes} />
                </div>
              </MotionCard>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </PageTransition>
  );
};

export default OperationsOverviewPage;
