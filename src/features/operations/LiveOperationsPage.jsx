import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { LinearRailwayVisualizer } from '../../components/visualizers/LinearRailwayVisualizer.jsx';
import { TrainStateBadge, DelayBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { ScheduleSimulationTrainModal } from '../../components/dialogs/ScheduleSimulationTrainModal.jsx';
import { DeployAdhocSpecialModal } from '../../components/dialogs/DeployAdhocSpecialModal.jsx';
import { Train, Search, PauseCircle, PlayCircle, Sliders, Clock, ArrowRight, Layers, Plus, Zap } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, MotionCard, TabTransition, AnimatedNumber } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const LiveOperationsPage = ({ onNavigateTab }) => {
  const {
    activeTrains,
    selectedTrain,
    setSelectedTrain,
    dispatchDecisions
  } = useSimulation();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalAction, setModalAction] = useState(null); // 'HOLD', 'RELEASE', 'PLATFORM', 'PRIORITY', 'DELAY'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isAdhocModalOpen, setIsAdhocModalOpen] = useState(false);

  const filteredTrains = activeTrains.filter((t) => {
    const matchesSearch =
      t.trainNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.trainName.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === 'RUNNING') return matchesSearch && t.state === 'RUNNING';
    if (statusFilter === 'DELAYED') return matchesSearch && t.delayMinutes > 0;
    if (statusFilter === 'HELD') return matchesSearch && t.state === 'HELD';
    return matchesSearch;
  });

  const handleOpenAction = (action) => {
    setModalAction(action);
    setIsModalOpen(true);
  };

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Top: Linear Track Visualizer */}
      <LinearRailwayVisualizer
        onSelectTrain={(train) => setSelectedTrain(train)}
        selectedTrainId={selectedTrain?.trainOperationId}
      />

      {/* Main Two-Column Operator Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Filterable Fleet List */}
        <div className="lg:col-span-5 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[var(--shadow-lg)] flex flex-col h-[560px]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Train className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-[var(--foreground)]">Live Fleet Roster (<AnimatedNumber value={activeTrains.length} />)</h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] transition-colors cursor-pointer shadow-xs"
                title="Schedule Catalog Train to Network (Section 4.1)"
              >
                <Plus className="w-3 h-3" />
                <span>Schedule Train</span>
              </button>
              <button
                type="button"
                onClick={() => setIsAdhocModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-[11px] transition-colors cursor-pointer shadow-xs"
                title="Deploy Ad-hoc Special Train (Section 4.3)"
              >
                <Zap className="w-3 h-3" />
                <span>Deploy Special</span>
              </button>
              <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                ● REAL-TIME
              </span>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search train by number or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Status Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {['ALL', 'RUNNING', 'DELAYED', 'HELD'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer transition-colors shrink-0 ${
                  statusFilter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Train List (Scrollable) */}
          <Stagger stagger={0.03} className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredTrains.length === 0 && (
              <EmptyState
                icon={<Train className="w-8 h-8" />}
                title="No trains in this view"
                description="No trains match the current search or status filter."
              />
            )}
            {filteredTrains.map((train) => {
              const isSelected = selectedTrain?.trainOperationId === train.trainOperationId;
              return (
                <StaggerItem key={train.trainOperationId}>
                <MotionCard
                  onClick={() => setSelectedTrain(train)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-blue-950/70 border-blue-500 shadow-md shadow-blue-500/10'
                      : 'bg-[var(--surface-sunken)] border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-sunken)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'
                    }`}>
                      {train.trainNumber.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-extrabold text-[var(--foreground)]">{train.trainNumber}</span>
                        <PriorityBadge priority={train.currentPriority} />
                      </div>
                      <p className="text-[11px] text-[var(--muted-foreground)] truncate max-w-[160px]">{train.trainName}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0 text-right">
                    <TrainStateBadge state={train.state} />
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-mono text-[var(--muted-foreground)]">{train.currentStationCode} → {train.nextStationCode}</span>
                      <DelayBadge minutes={train.delayMinutes} />
                    </div>
                  </div>
                </MotionCard>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>

        {/* Right Column (7 cols): Selected Train Command Deck & Telemetry */}
        <div className="lg:col-span-7 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[var(--shadow-lg)] flex flex-col h-[560px]">
          <TabTransition motionKey={selectedTrain?.trainOperationId || 'empty'} className="flex flex-col gap-4 h-full">
          {selectedTrain ? (
            <>
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-[var(--foreground)]">{selectedTrain.trainNumber}</span>
                    <span className="text-xs font-bold text-[var(--muted-foreground)]">{selectedTrain.trainName}</span>
                    <PriorityBadge priority={selectedTrain.currentPriority} />
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                    Route: <strong className="text-[var(--foreground)] font-mono">{selectedTrain.sourceStationCode} → {selectedTrain.destinationStationCode}</strong> | Type: {selectedTrain.trainType}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <TrainStateBadge state={selectedTrain.state} />
                  <DelayBadge minutes={selectedTrain.delayMinutes} />
                </div>
              </div>

              {/* Real-Time Telemetry Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-[var(--card)] p-2.5 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Speed</span>
                  <span className="font-mono text-sm font-extrabold text-emerald-400 mt-0.5 block">
                    {Math.round(selectedTrain.currentSpeedKmh)} km/h
                  </span>
                </div>

                <div className="bg-[var(--card)] p-2.5 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Current Block</span>
                  <span className="font-mono text-xs font-bold text-blue-400 mt-0.5 block truncate">
                    {selectedTrain.currentSectionId || 'SEC-MAIN-01'}
                  </span>
                </div>

                <div className="bg-[var(--card)] p-2.5 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Platform</span>
                  <span className="font-mono text-xs font-bold text-purple-400 mt-0.5 block">
                    Platform {selectedTrain.currentPlatformNumber || '1'}
                  </span>
                </div>

                <div className="bg-[var(--card)] p-2.5 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Block Progress</span>
                  <span className="font-mono text-sm font-extrabold text-amber-400 mt-0.5 block">
                    {Math.round((selectedTrain.percentThroughSection || 0) * 100)}%
                  </span>
                </div>
              </div>

              {/* Operational Dispatch Action Toolbar */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider block">
                  Dispatcher Interventions & Actions
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {selectedTrain.state === 'HELD' ? (
                    <button
                      onClick={() => handleOpenAction('RELEASE')}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-md"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>Release Train</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenAction('HOLD')}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-md"
                    >
                      <PauseCircle className="w-4 h-4" />
                      <span>Hold Train</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleOpenAction('PLATFORM')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--foreground)] font-semibold text-xs transition-colors cursor-pointer border border-[var(--border-strong)]"
                  >
                    <Layers className="w-3.5 h-3.5 text-purple-400" />
                    <span>Assign Platform</span>
                  </button>

                  <button
                    onClick={() => handleOpenAction('PRIORITY')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--foreground)] font-semibold text-xs transition-colors cursor-pointer border border-[var(--border-strong)]"
                  >
                    <Sliders className="w-3.5 h-3.5 text-blue-400" />
                    <span>Set Priority</span>
                  </button>

                  <button
                    onClick={() => handleOpenAction('DELAY')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--foreground)] font-semibold text-xs transition-colors cursor-pointer border border-[var(--border-strong)]"
                  >
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Inject Delay</span>
                  </button>
                </div>
              </div>

              {/* Recent Dispatch Log on this Train */}
              <div className="flex-1 overflow-y-auto space-y-2 bg-[var(--surface-sunken)] p-3 rounded-xl border border-[var(--border)]">
                <div className="flex items-center justify-between pb-1 text-[11px] font-bold text-[var(--muted-foreground)] border-b border-[var(--border)]">
                  <span>Operational Decision History</span>
                  <button
                    onClick={() => onNavigateTab && onNavigateTab('TRAIN_DETAIL')}
                    className="text-blue-400 hover:underline flex items-center gap-1 text-[10px]"
                  >
                    <span>Full Breakdown</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {dispatchDecisions.filter(d => d.trainOperationId === selectedTrain.trainOperationId).length === 0 ? (
                  <p className="text-xs text-[var(--muted-foreground)] text-center py-4">No manual dispatcher actions recorded yet</p>
                ) : (
                  dispatchDecisions
                    .filter(d => d.trainOperationId === selectedTrain.trainOperationId)
                    .map(d => (
                      <div key={d.id} className="text-xs p-2 rounded bg-[var(--surface-sunken)] border border-[var(--border)] flex items-center justify-between">
                        <div>
                          <span className="font-bold text-[var(--foreground)] uppercase font-mono">{d.action}</span>
                          <span className="text-[var(--muted-foreground)] ml-2">{d.reason}</span>
                        </div>
                        <span className="text-[10px] font-mono text-[var(--muted-foreground)]">
                          {new Date(d.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-[var(--muted-foreground)]">
              <Train className="w-10 h-10 text-[var(--muted-foreground)] mb-2" />
              <p className="text-sm font-semibold text-[var(--muted-foreground)]">Select a train to inspect real-time state & dispatch controls</p>
            </div>
          )}
          </TabTransition>
        </div>
      </div>

      {/* Action Dialog */}
      <DispatchActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        actionType={modalAction}
        train={selectedTrain}
      />

      {/* Schedule Simulation Train Modal (Section 4.1) */}
      <ScheduleSimulationTrainModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
      />

      {/* Deploy Ad-Hoc Special Train Modal (Section 4.3) */}
      <DeployAdhocSpecialModal
        isOpen={isAdhocModalOpen}
        onClose={() => setIsAdhocModalOpen(false)}
      />
    </PageTransition>
  );
};

export default LiveOperationsPage;
