import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { LinearRailwayVisualizer } from '../../components/visualizers/LinearRailwayVisualizer.jsx';
import { TrainStateBadge, DelayBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { 
  Train, 
  Search, 
  PauseCircle, 
  PlayCircle, 
  Sliders, 
  MapPin, 
  Gauge, 
  Clock, 
  ArrowRight, 
  AlertTriangle,
  Activity,
  Layers,
  ChevronRight,
  Send
} from 'lucide-react';

export const LiveOperationsPage = ({ onNavigateTab }) => {
  const { 
    activeTrains, 
    selectedTrain, 
    setSelectedTrain, 
    dispatchDecisions, 
    speedFactor, 
    clockTime 
  } = useSimulation();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalAction, setModalAction] = useState(null); // 'HOLD', 'RELEASE', 'PLATFORM', 'PRIORITY', 'DELAY'
  const [isModalOpen, setIsModalOpen] = useState(false);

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
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Top: Linear Track Visualizer */}
      <LinearRailwayVisualizer 
        onSelectTrain={(train) => setSelectedTrain(train)} 
        selectedTrainId={selectedTrain?.trainOperationId}
      />

      {/* Main Two-Column Operator Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Filterable Fleet List */}
        <div className="lg:col-span-5 bg-[#0F172A] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl flex flex-col h-[560px]">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Train className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white">Live Fleet Roster ({activeTrains.length})</h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
              ● REAL-TIME
            </span>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search train by number or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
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
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Train List (Scrollable) */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredTrains.map((train) => {
              const isSelected = selectedTrain?.trainOperationId === train.trainOperationId;
              return (
                <div
                  key={train.trainOperationId}
                  onClick={() => setSelectedTrain(train)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-blue-950/70 border-blue-500 shadow-md shadow-blue-500/10'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {train.trainNumber.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-extrabold text-white">{train.trainNumber}</span>
                        <PriorityBadge priority={train.currentPriority} />
                      </div>
                      <p className="text-[11px] text-slate-400 truncate max-w-[160px]">{train.trainName}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0 text-right">
                    <TrainStateBadge state={train.state} />
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-mono text-slate-400">{train.currentStationCode} → {train.nextStationCode}</span>
                      <DelayBadge minutes={train.delayMinutes} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (7 cols): Selected Train Command Deck & Telemetry */}
        <div className="lg:col-span-7 bg-[#0F172A] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl flex flex-col h-[560px]">
          {selectedTrain ? (
            <>
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-white">{selectedTrain.trainNumber}</span>
                    <span className="text-xs font-bold text-slate-300">{selectedTrain.trainName}</span>
                    <PriorityBadge priority={selectedTrain.currentPriority} />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Route: <strong className="text-slate-200 font-mono">{selectedTrain.sourceStationCode} → {selectedTrain.destinationStationCode}</strong> | Type: {selectedTrain.trainType}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <TrainStateBadge state={selectedTrain.state} />
                  <DelayBadge minutes={selectedTrain.delayMinutes} />
                </div>
              </div>

              {/* Real-Time Telemetry Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Speed</span>
                  <span className="font-mono text-sm font-extrabold text-emerald-400 mt-0.5 block">
                    {Math.round(selectedTrain.currentSpeedKmh)} km/h
                  </span>
                </div>

                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Block</span>
                  <span className="font-mono text-xs font-bold text-blue-400 mt-0.5 block truncate">
                    {selectedTrain.currentSectionId || 'SEC-MAIN-01'}
                  </span>
                </div>

                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Platform</span>
                  <span className="font-mono text-xs font-bold text-purple-400 mt-0.5 block">
                    Platform {selectedTrain.currentPlatformNumber || '1'}
                  </span>
                </div>

                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Block Progress</span>
                  <span className="font-mono text-sm font-extrabold text-amber-400 mt-0.5 block">
                    {Math.round((selectedTrain.percentThroughSection || 0) * 100)}%
                  </span>
                </div>
              </div>

              {/* Operational Dispatch Action Toolbar */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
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
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer border border-slate-700"
                  >
                    <Layers className="w-3.5 h-3.5 text-purple-400" />
                    <span>Assign Platform</span>
                  </button>

                  <button
                    onClick={() => handleOpenAction('PRIORITY')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer border border-slate-700"
                  >
                    <Sliders className="w-3.5 h-3.5 text-blue-400" />
                    <span>Set Priority</span>
                  </button>

                  <button
                    onClick={() => handleOpenAction('DELAY')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer border border-slate-700"
                  >
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Inject Delay</span>
                  </button>
                </div>
              </div>

              {/* Recent Dispatch Log on this Train */}
              <div className="flex-1 overflow-y-auto space-y-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                <div className="flex items-center justify-between pb-1 text-[11px] font-bold text-slate-400 border-b border-slate-800">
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
                  <p className="text-xs text-slate-500 text-center py-4">No manual dispatcher actions recorded yet</p>
                ) : (
                  dispatchDecisions
                    .filter(d => d.trainOperationId === selectedTrain.trainOperationId)
                    .map(d => (
                      <div key={d.id} className="text-xs p-2 rounded bg-slate-950 border border-slate-800/60 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-white uppercase font-mono">{d.action}</span>
                          <span className="text-slate-400 ml-2">{d.reason}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          {new Date(d.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500">
              <Train className="w-10 h-10 text-slate-700 mb-2" />
              <p className="text-sm font-semibold text-slate-400">Select a train to inspect real-time state & dispatch controls</p>
            </div>
          )}
        </div>
      </div>

      {/* Action Dialog */}
      <DispatchActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        actionType={modalAction}
        train={selectedTrain}
      />
    </div>
  );
};

export default LiveOperationsPage;
