import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { TrainStateBadge, DelayBadge, SeverityBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { 
  Sliders, 
  AlertTriangle, 
  PlayCircle, 
  PauseCircle, 
  Layers, 
  Clock, 
  History, 
  Train,
  CheckCircle2,
  ShieldAlert
} from 'lucide-react';

export const DispatchCenterPage = ({ onNavigateTab, onSelectTrain }) => {
  const { 
    activeTrains, 
    conflicts, 
    dispatchDecisions, 
    setSelectedTrain 
  } = useSimulation();

  const [modalAction, setModalAction] = useState(null);
  const [targetTrain, setTargetTrain] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openAction = (action, train) => {
    setTargetTrain(train);
    setModalAction(action);
    setIsModalOpen(true);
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
            <Sliders className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-white">Central Dispatch & Operational Control Center</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Manual regulation, track priority overrides, emergency holds, and resolution actions
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1 rounded-xl bg-amber-950/80 text-amber-300 font-bold border border-amber-800">
            {conflicts.length} Active Conflicts
          </span>
          <span className="px-3 py-1 rounded-xl bg-slate-900 text-slate-300 border border-slate-800">
            {activeTrains.filter((t) => t.state === 'HELD').length} Held Trains
          </span>
        </div>
      </div>

      {/* Grid: Active Conflicts Resolution Strip */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Conflict Resolution Queue</h3>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('CONFLICTS')}
            className="text-xs text-blue-400 hover:underline font-semibold cursor-pointer"
          >
            Open Interactive Conflict Graph
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {conflicts.map((conf) => (
            <div
              key={conf.conflictId}
              className="p-4 bg-slate-900/90 border border-slate-800 rounded-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-white">{conf.conflictId}</span>
                  <SeverityBadge severity={conf.severity} />
                </div>
                <span className="text-[11px] font-mono text-slate-400">{conf.sectionCode}</span>
              </div>

              <p className="text-xs text-slate-200">{conf.description}</p>

              <div className="p-2.5 rounded-lg bg-blue-950/40 border border-blue-800/60 text-xs text-blue-200">
                <strong className="text-blue-300 block mb-0.5">Recommended Resolution:</strong>
                {conf.recommendedAction}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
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
          ))}
        </div>
      </div>

      {/* Dispatch Decisions History Table */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Dispatch Decision Trail & Audit Log</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {dispatchDecisions.length} Decisions Executed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800 bg-slate-900/60">
                <th className="py-2.5 px-3">Decision ID</th>
                <th className="py-2.5 px-3">Train Number</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Reasoning / Justification</th>
                <th className="py-2.5 px-3">Dispatched By</th>
                <th className="py-2.5 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {dispatchDecisions.map((d) => (
                <tr key={d.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-bold text-slate-300">{d.id}</td>
                  <td className="py-2.5 px-3 text-white font-bold">{d.trainNumber || '12951'}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold border border-blue-800">
                      {d.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 max-w-xs truncate">{d.reason}</td>
                  <td className="py-2.5 px-3 text-slate-400">{d.actor || 'OPERATOR'}</td>
                  <td className="py-2.5 px-3 text-right text-slate-500">
                    {new Date(d.createdAt).toLocaleTimeString()}
                  </td>
                </tr>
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
    </div>
  );
};

export default DispatchCenterPage;
