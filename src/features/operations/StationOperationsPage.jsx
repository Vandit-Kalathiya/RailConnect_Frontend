import { useState, useEffect } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { CORRIDOR_STATIONS } from "../../context/simulationModel.js";
import { MapPin, Layers, Activity, Search, Train } from "lucide-react";
import { motion, PageTransition, Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const StationOperationsPage = ({ onNavigateTab, onSelectTrain }) => {
  const { activeTrains, setSelectedTrain, fetchStationDisplayBoard } = useSimulation();
  const [selectedStationCode, setSelectedStationCode] = useState('BRC');
  const [search, setSearch] = useState('');
  const [, setLiveBoard] = useState(null);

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
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Station Hub Operations & Display Boards</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Real-time platform allocation, passenger information display, and station dwell management
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1 rounded-xl bg-blue-950 text-blue-300 font-bold border border-blue-800">
            {currentStation.name} ({currentStation.code})
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--card)] text-[var(--muted-foreground)] border border-[var(--border)]">
            {currentStation.platforms} Platforms
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Station Selector (4 cols) */}
        <div className="lg:col-span-4 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 space-y-3 shadow-[var(--shadow-lg)] flex flex-col h-[580px]">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Corridor Stations</h3>
            <span className="text-[10px] font-mono text-[var(--muted-foreground)]">{CORRIDOR_STATIONS.length} Stations</span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search station..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-blue-500"
            />
          </div>

          <Stagger stagger={0.03} className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {filteredStations.length === 0 && (
              <EmptyState
                icon={<Search className="w-8 h-8" />}
                title="No stations found"
                description="No corridor stations match your search."
              />
            )}
            {filteredStations.map((stn) => {
              const isSelected = selectedStationCode === stn.code;
              return (
                <StaggerItem key={stn.code}>
                <MotionCard
                  as="button"
                  onClick={() => setSelectedStationCode(stn.code)}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-blue-600 text-white font-bold border-blue-400 shadow-md shadow-blue-600/30'
                      : 'bg-[var(--surface-sunken)] text-[var(--muted-foreground)] border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-sunken)]'
                  }`}
                >
                  <div>
                    <span className="font-mono text-xs uppercase block">{stn.code}</span>
                    <span className="text-xs block leading-tight">{stn.name}</span>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    isSelected ? 'bg-blue-800 text-white' : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'
                  }`}>
                    {stn.platforms} Plt
                  </span>
                </MotionCard>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>

        {/* Right Column: Live Station Display Board & Platform Status (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Station Passenger Information Board (LED Matrix Look) */}
          <div className="bg-[var(--surface-sunken)] border-2 border-amber-500/40 rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4 font-mono">
            <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
              <div className="flex items-center gap-2 text-amber-400">
                <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="inline-flex">
                <Activity className="w-4 h-4" />
                </motion.span>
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
                      <td colSpan="6" className="py-4">
                        <EmptyState
                          icon={<Train className="w-8 h-8" />}
                          title="No approaching trains"
                          description={`No approaching trains in the immediate 60-minute window for ${currentStation.name}.`}
                        />
                      </td>
                    </tr>
                  ) : (
                    stationTrains.map((train) => (
                      <motion.tr
                        key={train.trainOperationId}
                        onClick={() => handleTrainClick(train)}
                        initial={{ opacity: 0, y: 6 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        whileHover={{ x: 2 }}
                        transition={{ duration: 0.18 }}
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
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Platform Utilization Grid */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-[var(--foreground)]">Platform Allocation & Track Berths</h3>
              </div>
              <span className="text-xs text-[var(--muted-foreground)] font-mono">
                {currentStation.platforms} Total Berths
              </span>
            </div>

            <Stagger stagger={0.03} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array.from({ length: currentStation.platforms }).map((_, i) => {
                const platNum = String(i + 1);
                const occupyingTrain = stationTrains.find(
                  (t) => String(t.currentPlatformNumber || '1') === platNum
                );

                return (
                  <MotionCard
                    key={platNum}
                    className={`p-3.5 rounded-xl border space-y-2 transition-all ${
                      occupyingTrain
                        ? 'bg-blue-950/40 border-blue-500/70 shadow-md'
                        : 'bg-[var(--surface-sunken)] border-[var(--border)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-extrabold text-[var(--foreground)]">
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
                        <div className="text-[var(--foreground)] font-bold">{occupyingTrain.trainNumber} - {occupyingTrain.trainName}</div>
                        <div className="text-[10px] text-[var(--muted-foreground)]">Next: {occupyingTrain.nextStationCode}</div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-[var(--muted-foreground)]">Available for next scheduled train arrival</p>
                    )}
                  </MotionCard>
                );
              })}
            </Stagger>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default StationOperationsPage;
