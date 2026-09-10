import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { SeverityBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { 
  AlertTriangle, 
  ArrowRight, 
  GitMerge, 
  ShieldAlert, 
  CheckCircle2, 
  Sliders,
  Train
} from 'lucide-react';

export const ConflictManagementPage = ({ onNavigateTab }) => {
  const { conflicts, activeTrains } = useSimulation();
  const [selectedConflict, setSelectedConflict] = useState(null);

  React.useEffect(() => {
    if (conflicts.length > 0 && !selectedConflict) {
      setSelectedConflict(conflicts[0]);
    } else if (conflicts.length === 0) {
      setSelectedConflict(null);
    }
  }, [conflicts, selectedConflict]);

  const [modalAction, setModalAction] = useState(null);
  const [targetTrain, setTargetTrain] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openAction = (action, train) => {
    setTargetTrain(train);
    setModalAction(action);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-extrabold text-white">Operational Conflict Intelligence & Visualizer</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Headway violations, track overlap detection, platform dwell contention, and resolution alternatives
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-amber-950/80 text-amber-300 font-bold font-mono text-xs border border-amber-800">
          {conflicts.length} Active Contention Points
        </span>
      </div>

      {conflicts.length === 0 ? (
        <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-12 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-white">Zero Active Contention Points</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            All running train services are operating within safety headway buffers. No track overlaps or platform dwell conflicts detected in the simulation engine.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Conflict Cards List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            {conflicts.map((conf) => {
              const isSelected = selectedConflict?.conflictId === conf.conflictId;
              return (
                <div
                  key={conf.conflictId}
                  onClick={() => setSelectedConflict(conf)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-blue-950/40 border-blue-500 shadow-lg shadow-blue-500/10'
                      : 'bg-[#0F172A] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white">{conf.conflictId}</span>
                      <SeverityBadge severity={conf.severity} />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{conf.type}</span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-200">{conf.sectionCode}</h4>
                  <p className="text-xs text-slate-400 leading-snug">{conf.description}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                    <span className="text-slate-400 font-mono">
                      Train {conf.trainA?.trainNumber} vs {conf.trainB?.trainNumber}
                    </span>
                    <span className="text-blue-400 font-semibold flex items-center gap-1 text-[11px]">
                      <span>Inspect Graph</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

        {/* Right Column: Interactive Conflict Visualizer Diagram (7 cols) */}
        <div className="lg:col-span-7 bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-5">
          {selectedConflict ? (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">Conflict Topology & Resolution Simulator</h3>
                    <SeverityBadge severity={selectedConflict.severity} />
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    Section: {selectedConflict.sectionCode}
                  </p>
                </div>
              </div>

              {/* ASCII / Graphical Conflict Representation */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 font-mono text-xs space-y-4">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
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
                    <div className="px-3 py-1 rounded-lg bg-rose-950/80 border border-rose-500/80 text-rose-300 font-bold text-xs flex items-center gap-1.5 animate-pulse">
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                      <span>CONTENTION POINT: {selectedConflict.sectionCode}</span>
                    </div>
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
                <p className="text-slate-200">{selectedConflict.recommendedAction}</p>
                <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between">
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
            <p className="text-xs text-slate-500 text-center py-12">Select a conflict to inspect details</p>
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
    </div>
  );
};

export default ConflictManagementPage;
