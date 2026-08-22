import React, { useState } from 'react';
import { useSimulation, CORRIDOR_STATIONS } from '../../context/SimulationContext.jsx';
import { TrainStateBadge, DelayBadge } from '../../components/common/StatusBadges.jsx';
import { Layers, Activity, AlertTriangle, ShieldCheck, CheckCircle2, Sliders } from 'lucide-react';

export const TrackNetworkPage = ({ onNavigateTab, onSelectTrain }) => {
  const { activeTrains, setSelectedTrain } = useSimulation();
  const [filterState, setFilterState] = useState('ALL'); // ALL, OCCUPIED, FREE, RESERVED

  // Generate track sections for corridor stations
  const trackSections = [];
  for (let i = 0; i < CORRIDOR_STATIONS.length - 1; i++) {
    const from = CORRIDOR_STATIONS[i];
    const to = CORRIDOR_STATIONS[i + 1];

    // Up Main section
    const upTrain = activeTrains.find(
      (t) => (t.currentStationCode === from.code && t.nextStationCode === to.code) ||
             (t.currentStationCode === to.code && t.nextStationCode === from.code)
    );

    trackSections.push({
      sectionId: `SEC-${from.code}-${to.code}-UP`,
      name: `${from.name} → ${to.name} (Up Main)`,
      fromStation: from.code,
      toStation: to.code,
      lineType: 'UP_MAIN',
      lengthKm: to.km - from.km,
      state: upTrain ? 'OCCUPIED' : 'FREE',
      activeTrain: upTrain || null,
      maxSpeedKmh: 130,
      signaling: 'AUTOMATIC_BLOCK'
    });

    // Down Main section
    trackSections.push({
      sectionId: `SEC-${to.code}-${from.code}-DN`,
      name: `${to.name} → ${from.name} (Down Main)`,
      fromStation: to.code,
      toStation: from.code,
      lineType: 'DOWN_MAIN',
      lengthKm: to.km - from.km,
      state: 'FREE',
      activeTrain: null,
      maxSpeedKmh: 130,
      signaling: 'AUTOMATIC_BLOCK'
    });
  }

  const filteredSections = trackSections.filter((sec) => {
    if (filterState === 'OCCUPIED') return sec.state === 'OCCUPIED';
    if (filterState === 'FREE') return sec.state === 'FREE';
    return true;
  });

  const handleTrainClick = (train) => {
    if (!train) return;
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
            <Layers className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-white">Track Block Occupancy & Signaling Grid</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Interlocking sections, automatic block signaling, and headway occupancy monitoring
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs">
          {['ALL', 'OCCUPIED', 'FREE'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterState(s)}
              className={`px-3 py-1 rounded font-semibold cursor-pointer transition-colors ${
                filterState === s
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Track Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSections.map((sec) => (
          <div
            key={sec.sectionId}
            className={`p-4 rounded-2xl border space-y-3 transition-all ${
              sec.state === 'OCCUPIED'
                ? 'bg-blue-950/40 border-blue-500/70 shadow-lg shadow-blue-500/10'
                : 'bg-[#0F172A] border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-400">{sec.sectionId}</span>
              <span
                className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                  sec.state === 'OCCUPIED'
                    ? 'bg-blue-600 text-white animate-pulse'
                    : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                }`}
              >
                ● {sec.state}
              </span>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white">{sec.name}</h4>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                Length: {sec.lengthKm} KM | Max Permitted Speed: {sec.maxSpeedKmh} km/h
              </p>
            </div>

            {sec.activeTrain ? (
              <div
                onClick={() => handleTrainClick(sec.activeTrain)}
                className="p-3 bg-slate-900/90 border border-slate-700/80 rounded-xl space-y-1.5 cursor-pointer hover:border-blue-400 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-extrabold text-white">
                    Train {sec.activeTrain.trainNumber}
                  </span>
                  <DelayBadge minutes={sec.activeTrain.delayMinutes} />
                </div>
                <p className="text-[11px] text-slate-300 truncate">{sec.activeTrain.trainName}</p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px] font-mono text-slate-400">
                  <span>Speed: {Math.round(sec.activeTrain.currentSpeedKmh)} km/h</span>
                  <span>{Math.round((sec.activeTrain.percentThroughSection || 0) * 100)}% Traversed</span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-slate-900/30 border border-slate-800/40 rounded-xl text-center text-xs text-slate-500 font-mono">
                Track block clear & interlocked
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrackNetworkPage;
