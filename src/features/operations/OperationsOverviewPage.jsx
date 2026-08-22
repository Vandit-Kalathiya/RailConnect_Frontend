import React from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { MetricCard } from '../../components/common/MetricCard.jsx';
import { LinearRailwayVisualizer } from '../../components/visualizers/LinearRailwayVisualizer.jsx';
import { TrainStateBadge, DelayBadge, SeverityBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { 
  Train, 
  Clock, 
  AlertTriangle, 
  Activity, 
  Layers, 
  TrendingDown, 
  Sliders, 
  ShieldAlert, 
  ArrowRight,
  Radio
} from 'lucide-react';

export const OperationsOverviewPage = ({ onNavigateTab, onSelectTrain }) => {
  const { 
    activeTrains, 
    conflicts, 
    dispatchDecisions, 
    systemHealth, 
    speedFactor, 
    simStatus,
    setSelectedTrain
  } = useSimulation();

  const totalTrains = activeTrains.length;
  const runningTrains = activeTrains.filter((t) => t.state === 'RUNNING').length;
  const delayedTrains = activeTrains.filter((t) => t.delayMinutes > 0).length;
  const heldTrains = activeTrains.filter((t) => t.state === 'HELD').length;
  const approachingTrains = activeTrains.filter((t) => t.state === 'APPROACHING_STATION').length;
  const averageDelay = Math.round(
    activeTrains.reduce((acc, t) => acc + (t.delayMinutes || 0), 0) / (totalTrains || 1)
  );

  const handleTrainClick = (train) => {
    setSelectedTrain(train);
    if (onSelectTrain) onSelectTrain(train);
    if (onNavigateTab) onNavigateTab('TRAIN_DETAIL');
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Top Section: Overview Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0F172A] border border-slate-800/80 p-4 rounded-2xl shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-base font-extrabold text-white tracking-tight">
              Network Operations & Fleet Command Overview
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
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
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <MetricCard
          title="Monitored Trains"
          value={totalTrains}
          subtitle="Active fleet"
          icon={<Train className="w-4 h-4" />}
          accentColor="blue"
        />
        <MetricCard
          title="Running On-Track"
          value={runningTrains}
          subtitle="Clear signals"
          icon={<Activity className="w-4 h-4" />}
          accentColor="emerald"
        />
        <MetricCard
          title="Delayed Trains"
          value={delayedTrains}
          subtitle="Above threshold"
          icon={<TrendingDown className="w-4 h-4" />}
          accentColor="amber"
        />
        <MetricCard
          title="Held Operations"
          value={heldTrains}
          subtitle="Dispatcher hold"
          icon={<AlertTriangle className="w-4 h-4" />}
          accentColor="rose"
        />
        <MetricCard
          title="Active Conflicts"
          value={conflicts.length}
          subtitle="Headway / Platform"
          icon={<ShieldAlert className="w-4 h-4" />}
          accentColor={conflicts.length > 0 ? 'rose' : 'blue'}
        />
        <MetricCard
          title="Average Delay"
          value={`+${averageDelay}m`}
          subtitle="Corridor average"
          icon={<Clock className="w-4 h-4" />}
          accentColor="purple"
        />
      </div>

      {/* Linear Corridor Preview */}
      <LinearRailwayVisualizer onSelectTrain={handleTrainClick} />

      {/* Two Column Grid: Active Conflicts + Fleet Disruption Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Active Operational Conflicts */}
        <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Active Operational Conflicts ({conflicts.length})</h3>
            </div>
            <button
              onClick={() => onNavigateTab && onNavigateTab('CONFLICTS')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Conflict Graph</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5">
            {conflicts.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/60 rounded-xl border border-slate-800">
                <p className="text-xs font-semibold text-emerald-400">No active conflicts detected</p>
                <p className="text-[11px] text-slate-500 mt-0.5">All route interlockings and headway buffers are within safe tolerances.</p>
              </div>
            ) : (
              conflicts.map((conf) => (
                <div
                  key={conf.conflictId}
                  className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl space-y-2 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-200">{conf.conflictId}</span>
                      <SeverityBadge severity={conf.severity} />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{conf.sectionCode}</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-snug">{conf.description}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                    <span className="text-slate-400">
                      Involved: <strong className="text-white font-mono">{conf.trainA?.trainNumber}</strong> vs <strong className="text-white font-mono">{conf.trainB?.trainNumber}</strong>
                    </span>
                    <button
                      onClick={() => onNavigateTab && onNavigateTab('DISPATCH_CENTER')}
                      className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[10px] transition-colors cursor-pointer"
                    >
                      Resolve in Dispatch
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: High Priority & Delayed Trains Watchlist */}
        <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Train className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white">Critical Fleet Watchlist</h3>
            </div>
            <button
              onClick={() => onNavigateTab && onNavigateTab('TRAINS')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({activeTrains.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {activeTrains.slice(0, 5).map((train) => (
              <div
                key={train.trainOperationId}
                onClick={() => handleTrainClick(train)}
                className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-xl flex items-center justify-between gap-3 hover:border-slate-700 hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-blue-400 shrink-0 font-bold font-mono text-xs">
                    {train.currentStationCode}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-extrabold text-white">{train.trainNumber}</span>
                      <PriorityBadge priority={train.currentPriority} />
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-xs">{train.trainName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-right">
                  <div className="hidden sm:block">
                    <span className="font-mono text-xs text-slate-300 block leading-none">
                      {Math.round(train.currentSpeedKmh)} km/h
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                      Next: {train.nextStationCode}
                    </span>
                  </div>
                  <TrainStateBadge state={train.state} />
                  <DelayBadge minutes={train.delayMinutes} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OperationsOverviewPage;
