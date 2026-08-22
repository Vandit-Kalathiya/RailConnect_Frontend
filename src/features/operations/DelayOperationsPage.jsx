import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { DelayBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { 
  TrendingDown, 
  Clock, 
  AlertTriangle, 
  Play, 
  Sliders, 
  Activity,
  Train
} from 'lucide-react';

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
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-rose-400" />
            <h2 className="text-base font-extrabold text-white">Delay Operations & Disruption Injection Studio</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time delay tracking, cascading propagation analysis, and what-if disruption simulation
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1 rounded-xl bg-rose-950/80 text-rose-300 font-bold border border-rose-800">
            {delayedTrains.length} Delayed Trains
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Disruption / Delay Injection Studio (5 cols) */}
        <div className="lg:col-span-5 bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Clock className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Simulate Disruption (Delay Injection)</h3>
          </div>

          <form onSubmit={handleInjectDelay} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Target Train Operation
              </label>
              <select
                value={selectedTrainOpId}
                onChange={(e) => setSelectedTrainOpId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {activeTrains.map((t) => (
                  <option key={t.trainOperationId} value={t.trainOperationId}>
                    {t.trainNumber} - {t.trainName} ({t.currentStationCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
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
              <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                <span>+2m (Minor)</span>
                <span>+30m</span>
                <span>+60m (Severe)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Root Disruption Cause
              </label>
              <select
                value={delayCause}
                onChange={(e) => setDelayCause(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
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
        <div className="lg:col-span-7 bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold text-white">Active Delayed Trains Roster</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {delayedTrains.length} Disrupted Runs
            </span>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {delayedTrains.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/60 rounded-xl border border-slate-800">
                <p className="text-xs font-semibold text-emerald-400">All active trains are currently within schedule</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Use the disruption studio on the left to test delay propagation.</p>
              </div>
            ) : (
              delayedTrains.map((train) => (
                <div
                  key={train.trainOperationId}
                  onClick={() => handleTrainClick(train)}
                  className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl flex items-center justify-between gap-3 hover:border-slate-700 hover:bg-slate-850 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-blue-400 font-mono text-xs font-bold shrink-0">
                      {train.trainNumber.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-white">{train.trainNumber}</span>
                        <PriorityBadge priority={train.currentPriority} />
                      </div>
                      <p className="text-[11px] text-slate-400 truncate max-w-xs">{train.trainName}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-right">
                    <span className="text-[10px] font-mono text-slate-400">{train.currentStationCode}</span>
                    <DelayBadge minutes={train.delayMinutes} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DelayOperationsPage;
