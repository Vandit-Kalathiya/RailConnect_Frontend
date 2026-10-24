import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { CORRIDOR_STATIONS } from "../../context/simulationModel.js";
import { Train } from "lucide-react";

export const LinearRailwayVisualizer = ({ onSelectTrain, selectedTrainId }) => {
  const { activeTrains } = useSimulation();
  const [directionFilter, setDirectionFilter] = useState('ALL'); // ALL, UP, DOWN
  const [selectedStation, setSelectedStation] = useState(null);

  // Compute position on the linear track based on stations and percentThroughSection
  const calculateTrainLinearPercent = (train) => {
    const totalKm = CORRIDOR_STATIONS[CORRIDOR_STATIONS.length - 1].km;
    const currStn = CORRIDOR_STATIONS.find((s) => s.code === train.currentStationCode) || CORRIDOR_STATIONS[0];
    const nextStn = CORRIDOR_STATIONS.find((s) => s.code === train.nextStationCode) || currStn;

    const segmentKm = Math.max(1, nextStn.km - currStn.km);
    const progressKm = currStn.km + segmentKm * (train.percentThroughSection || 0);

    return Math.max(2, Math.min(98, (progressKm / totalKm) * 100));
  };

  const filteredTrains = activeTrains.filter((train) => {
    if (directionFilter === 'UP' && train.sourceStationCode === 'MMCT') return true;
    if (directionFilter === 'DOWN' && train.sourceStationCode === 'ADI') return true;
    return directionFilter === 'ALL';
  });

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[var(--shadow-lg)]">
      {/* Visualizer Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[var(--border)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            <h3 className="text-sm font-bold text-[var(--foreground)] tracking-wide">
              Western Railway Linear Corridor Visualizer
            </h3>
            <span className="text-[10px] font-mono font-bold bg-blue-950 text-blue-300 px-2 py-0.5 rounded border border-blue-800">
              ADI–MMCT 493 KM
            </span>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Real-time track block occupancy and dynamic train headway visualization
          </p>
        </div>

        {/* Direction Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-[var(--surface-sunken)] p-1 rounded-lg border border-[var(--border)] text-xs">
          <button
            onClick={() => setDirectionFilter('ALL')}
            className={`px-2.5 py-1 rounded font-semibold cursor-pointer transition-colors ${
              directionFilter === 'ALL'
                ? 'bg-blue-600 text-white'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            All Tracks
          </button>
          <button
            onClick={() => setDirectionFilter('UP')}
            className={`px-2.5 py-1 rounded font-semibold cursor-pointer transition-colors ${
              directionFilter === 'UP'
                ? 'bg-blue-600 text-white'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Up Main (MMCT → ADI)
          </button>
          <button
            onClick={() => setDirectionFilter('DOWN')}
            className={`px-2.5 py-1 rounded font-semibold cursor-pointer transition-colors ${
              directionFilter === 'DOWN'
                ? 'bg-blue-600 text-white'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Down Main (ADI → MMCT)
          </button>
        </div>
      </div>

      {/* Corridor Linear Track SVG & Nodes Container */}
      <div className="relative pt-6 pb-12 overflow-x-auto min-h-[220px]">
        <div className="min-w-[840px] px-8 relative">
          {/* Main Track Rails (Dual Line) */}
          <div className="relative my-10">
            {/* Upper Rail - Up Direction */}
            <div className="h-1 bg-gradient-to-r from-blue-700 via-sky-600 to-blue-700 rounded-full shadow-[0_0_12px_rgba(37,99,235,0.4)]" />

            {/* Center Track Sleepers representation */}
            <div className="h-4 flex items-center justify-between opacity-30 px-2">
              {Array.from({ length: 45 }).map((_, i) => (
                <div key={i} className="w-0.5 h-3 bg-[var(--border-strong)]" />
              ))}
            </div>

            {/* Lower Rail - Down Direction */}
            <div className="h-1 bg-gradient-to-r from-blue-700 via-sky-600 to-blue-700 rounded-full shadow-[0_0_12px_rgba(37,99,235,0.4)]" />

            {/* Station Nodes plotted on Track */}
            <div className="absolute inset-0 flex justify-between items-center -top-3">
              {CORRIDOR_STATIONS.map((stn) => {
                const totalKm = CORRIDOR_STATIONS[CORRIDOR_STATIONS.length - 1].km;
                const leftPercent = (stn.km / totalKm) * 100;
                const isSelected = selectedStation?.code === stn.code;

                return (
                  <div
                    key={stn.code}
                    onClick={() => setSelectedStation(isSelected ? null : stn)}
                    style={{ left: `${leftPercent}%` }}
                    className="absolute -translate-x-1/2 flex flex-col items-center cursor-pointer group z-10"
                  >
                    {/* Node Dot / Platform indicator */}
                    <div
                      className={`w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center ${
                        isSelected
                          ? 'bg-blue-500 border-white ring-4 ring-blue-500/40 scale-125'
                          : 'bg-[var(--surface-sunken)] border-blue-400 group-hover:border-white group-hover:scale-110'
                      }`}
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-300" />
                    </div>

                    {/* Station Name & Code Label */}
                    <div className="mt-2 text-center select-none">
                      <span className="font-mono text-[11px] font-bold text-[var(--foreground)] block group-hover:text-blue-300 transition-colors leading-none">
                        {stn.code}
                      </span>
                      <span className="text-[9px] text-[var(--muted-foreground)] block font-medium truncate max-w-[70px] leading-tight mt-0.5">
                        {stn.name.split(' ')[0]}
                      </span>
                      <span className="text-[8px] font-mono text-[var(--muted-foreground)] block leading-none">
                        {stn.km} km
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Moving Train Markers */}
            {filteredTrains.map((train) => {
              const linearPos = calculateTrainLinearPercent(train);
              const isSelected = selectedTrainId === train.trainOperationId;
              const isUpDirection = train.sourceStationCode === 'MMCT';

              return (
                <div
                  key={train.trainOperationId}
                  onClick={() => onSelectTrain && onSelectTrain(train)}
                  style={{
                    left: `${linearPos}%`,
                    top: isUpDirection ? '-42px' : '18px',
                    transition: 'left 1s cubic-bezier(0.2, 0.8, 0.2, 1)'
                  }}
                  className={`absolute -translate-x-1/2 z-20 cursor-pointer group flex flex-col items-center`}
                >
                  {/* Train Bubble Indicator */}
                  <div
                    className={`px-2 py-1 rounded-lg border shadow-xl flex items-center gap-1.5 transition-all ${
                      isSelected
                        ? 'bg-blue-600 border-white ring-4 ring-blue-500/50 scale-110 text-white'
                        : train.state === 'HELD'
                        ? 'bg-rose-900 border-rose-500 text-rose-100 animate-bounce'
                        : train.state === 'DELAYED'
                        ? 'bg-amber-900 border-amber-500 text-amber-100'
                        : 'bg-[var(--surface-sunken)] border-[var(--border-strong)] text-[var(--foreground)] hover:border-blue-400'
                    }`}
                  >
                    <Train className="w-3.5 h-3.5 shrink-0 text-blue-300" />
                    <span className="font-mono text-xs font-extrabold tracking-tight">
                      {train.trainNumber}
                    </span>
                    <span className="text-[9px] font-mono opacity-80">
                      {Math.round(train.currentSpeedKmh)}kph
                    </span>
                  </div>

                  {/* Delay pill if delayed or held */}
                  {train.delayMinutes > 0 && (
                    <span className="mt-0.5 text-[9px] font-mono font-bold px-1 rounded bg-amber-950 text-amber-300 border border-amber-800">
                      +{train.delayMinutes}m
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Station Platform Details Drawer if Station is Clicked */}
      {selectedStation && (
        <div className="bg-[var(--surface-sunken)] p-3.5 rounded-xl border border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-4 animate-fade-in">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs bg-blue-950 text-blue-300 px-2 py-0.5 rounded border border-blue-800">
                {selectedStation.code}
              </span>
              <h4 className="text-sm font-bold text-[var(--foreground)]">{selectedStation.name}</h4>
              <span className="text-xs text-[var(--muted-foreground)]">({selectedStation.km} km marker)</span>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">
              Platform Capacity: <strong className="text-[var(--foreground)]">{selectedStation.platforms} Platforms</strong> |
              Electrified Double Line with Automatic Block Signaling
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedStation(null)}
              className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] px-2.5 py-1 rounded bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LinearRailwayVisualizer;
