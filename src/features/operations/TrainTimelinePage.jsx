import React from 'react';
import { useSimulation, CORRIDOR_STATIONS } from '../../context/SimulationContext.jsx';
import { TrainStateBadge, DelayBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { 
  CalendarClock, 
  MapPin, 
  Clock, 
  ArrowLeft, 
  CheckCircle2, 
  CircleDot, 
  Circle,
  Train
} from 'lucide-react';

export const TrainTimelinePage = ({ onNavigateTab }) => {
  const { selectedTrain } = useSimulation();

  if (!selectedTrain) {
    return (
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
        <Train className="w-12 h-12 text-slate-600 mx-auto" />
        <h3 className="text-base font-bold text-white">No Train Selected</h3>
        <p className="text-xs">Please select a train from the Fleet Monitor or Live Operations view.</p>
        <button
          onClick={() => onNavigateTab && onNavigateTab('TRAINS')}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs cursor-pointer"
        >
          Open Train Fleet
        </button>
      </div>
    );
  }

  // Find index of current station
  const currentStnIdx = CORRIDOR_STATIONS.findIndex(
    (s) => s.code === selectedTrain.currentStationCode
  );

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab && onNavigateTab('TRAIN_DETAIL')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Back to Details"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-white font-mono">{selectedTrain.trainNumber}</h2>
              <span className="text-sm font-bold text-slate-300">{selectedTrain.trainName}</span>
              <PriorityBadge priority={selectedTrain.currentPriority} />
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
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
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Route Station Trajectory (ADI — MMCT)</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">Total Distance: 493 KM</span>
        </div>

        {/* Vertical Stepper Timeline */}
        <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {CORRIDOR_STATIONS.map((stn, idx) => {
            const isPassed = currentStnIdx > idx;
            const isCurrent = currentStnIdx === idx;
            const isUpcoming = currentStnIdx < idx;

            return (
              <div key={stn.code} className="relative flex items-start gap-4">
                {/* Timeline Node Marker */}
                <div
                  className={`absolute -left-6 sm:-left-8 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                    isPassed
                      ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                      : isCurrent
                      ? 'bg-blue-600 border-white ring-4 ring-blue-500/40 text-white animate-pulse'
                      : 'bg-slate-900 border-slate-700 text-slate-500'
                  }`}
                >
                  {isPassed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : isCurrent ? (
                    <Train className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-2.5 h-2.5" />
                  )}
                </div>

                {/* Station Box */}
                <div
                  className={`flex-1 p-4 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-blue-950/40 border-blue-500/60 shadow-lg shadow-blue-500/5'
                      : isPassed
                      ? 'bg-slate-900/60 border-slate-800/80'
                      : 'bg-slate-900/30 border-slate-800/40 opacity-70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                        {stn.code}
                      </span>
                      <h4 className="text-sm font-bold text-white">{stn.name}</h4>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono">
                      <span className="text-slate-400">{stn.km} km</span>
                      <span className="text-slate-500 font-medium">Plat {stn.platforms}</span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px] animate-pulse">
                          CURRENT DWELL / SECTION
                        </span>
                      )}
                      {isPassed && (
                        <span className="text-emerald-400 text-[11px] font-bold">● DEPARTED</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrainTimelinePage;
