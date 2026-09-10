import React, { useState, useEffect } from 'react';
import { useSimulation, CORRIDOR_STATIONS } from '../../context/SimulationContext.jsx';
import { TrainStateBadge, DelayBadge } from '../../components/common/StatusBadges.jsx';
import { MapPin, Layers, Clock, Train, ArrowRight, Activity, Search } from 'lucide-react';

export const StationOperationsPage = ({ onNavigateTab, onSelectTrain }) => {
  const { activeTrains, setSelectedTrain, fetchStationDisplayBoard } = useSimulation();
  const [selectedStationCode, setSelectedStationCode] = useState('BRC');
  const [search, setSearch] = useState('');
  const [liveBoard, setLiveBoard] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    const loadBoard = async () => {
      if (fetchStationDisplayBoard) {
        const board = await fetchStationDisplayBoard(selectedStationCode);
        if (isCurrent && board) {
          setLiveBoard(board);
        }
      }
    };
    loadBoard();
    return () => {
      isCurrent = false;
    };
  }, [selectedStationCode, fetchStationDisplayBoard]);

  const currentStation = CORRIDOR_STATIONS.find((s) => s.code === selectedStationCode) || CORRIDOR_STATIONS[3];

  const filteredStations = CORRIDOR_STATIONS.filter(
    (s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.code.toLowerCase().includes(search.toLowerCase())
  );

  // Live display board trains for the selected station
  const stationTrains = activeTrains.filter(
    (t) => t.currentStationCode === selectedStationCode || t.nextStationCode === selectedStationCode
  );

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
            <MapPin className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-white">Station Hub Operations & Display Boards</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time platform allocation, passenger information display, and station dwell management
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1 rounded-xl bg-blue-950 text-blue-300 font-bold border border-blue-800">
            {currentStation.name} ({currentStation.code})
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-slate-300 border border-slate-800">
            {currentStation.platforms} Platforms
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Station Selector (4 cols) */}
        <div className="lg:col-span-4 bg-[#0F172A] border border-slate-800/90 rounded-2xl p-4 space-y-3 shadow-xl flex flex-col h-[580px]">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Corridor Stations</h3>
            <span className="text-[10px] font-mono text-slate-500">{CORRIDOR_STATIONS.length} Stations</span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search station..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {filteredStations.map((stn) => {
              const isSelected = selectedStationCode === stn.code;
              return (
                <button
                  key={stn.code}
                  onClick={() => setSelectedStationCode(stn.code)}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-blue-600 text-white font-bold border-blue-400 shadow-md shadow-blue-600/30'
                      : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
                  }`}
                >
                  <div>
                    <span className="font-mono text-xs uppercase block">{stn.code}</span>
                    <span className="text-xs block leading-tight">{stn.name}</span>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    isSelected ? 'bg-blue-800 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {stn.platforms} Plt
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Station Display Board & Platform Status (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Station Passenger Information Board (LED Matrix Look) */}
          <div className="bg-slate-950 border-2 border-amber-500/40 rounded-2xl p-5 shadow-2xl space-y-4 font-mono">
            <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
              <div className="flex items-center gap-2 text-amber-400">
                <Activity className="w-4 h-4 animate-pulse" />
                <span className="font-bold text-xs uppercase tracking-wider">
                  Live Station Board — {currentStation.name} ({currentStation.code})
                </span>
              </div>
              <span className="text-[10px] text-amber-400/80">AUTOMATIC PASSENGER INFO</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-amber-500/80 uppercase text-[10px] border-b border-amber-500/20">
                    <th className="py-2 px-3">Train #</th>
                    <th className="py-2 px-3">Train Name</th>
                    <th className="py-2 px-3">Destination</th>
                    <th className="py-2 px-3">Expected Time</th>
                    <th className="py-2 px-3">Platform</th>
                    <th className="py-2 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-500/10 text-amber-300">
                  {stationTrains.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-amber-500/60 font-medium">
                        No approaching trains in the immediate 60-minute window for {currentStation.name}.
                      </td>
                    </tr>
                  ) : (
                    stationTrains.map((train) => (
                      <tr
                        key={train.trainOperationId}
                        onClick={() => handleTrainClick(train)}
                        className="hover:bg-amber-500/5 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-3 font-bold text-amber-200">{train.trainNumber}</td>
                        <td className="py-3 px-3 truncate max-w-xs">{train.trainName}</td>
                        <td className="py-3 px-3">{train.destinationStationCode}</td>
                        <td className="py-3 px-3">
                          {train.delayMinutes > 0 ? (
                            <span className="text-rose-400 font-bold">DELAYED +{train.delayMinutes}m</span>
                          ) : (
                            <span className="text-emerald-400">ON TIME</span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-bold text-white bg-amber-500/10 rounded">
                          PLT {train.currentPlatformNumber || '1'}
                        </td>
                        <td className="py-3 px-3 text-right font-bold">
                          {train.state === 'HELD' ? (
                            <span className="text-rose-400">REGULATION HOLD</span>
                          ) : (
                            <span className="text-amber-400">{train.state}</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Platform Utilization Grid */}
          <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white">Platform Allocation & Track Berths</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {currentStation.platforms} Total Berths
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array.from({ length: currentStation.platforms }).map((_, i) => {
                const platNum = String(i + 1);
                const occupyingTrain = stationTrains.find(
                  (t) => String(t.currentPlatformNumber || '1') === platNum
                );

                return (
                  <div
                    key={platNum}
                    className={`p-3.5 rounded-xl border space-y-2 transition-all ${
                      occupyingTrain
                        ? 'bg-blue-950/40 border-blue-500/70 shadow-md'
                        : 'bg-slate-900/60 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-extrabold text-slate-200">
                        Platform {platNum}
                      </span>
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                          occupyingTrain
                            ? 'bg-blue-900 text-blue-200 border border-blue-700'
                            : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        }`}
                      >
                        {occupyingTrain ? 'OCCUPIED' : 'FREE'}
                      </span>
                    </div>

                    {occupyingTrain ? (
                      <div className="text-xs space-y-0.5 font-mono">
                        <div className="text-white font-bold">{occupyingTrain.trainNumber} - {occupyingTrain.trainName}</div>
                        <div className="text-[10px] text-slate-400">Next: {occupyingTrain.nextStationCode}</div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500">Available for next scheduled train arrival</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StationOperationsPage;
