import { useState, useEffect } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { TrainStateBadge, DelayBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { Train, Clock, ArrowLeft, Sliders, PauseCircle, PlayCircle, TrendingDown, History } from "lucide-react";
import { motion, PageTransition, Stagger, StaggerItem, AnimatedNumber } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const TrainDetailPage = ({ onNavigateTab }) => {
  const { selectedTrain, dispatchDecisions, fetchTrainStops, fetchTrainDelays } = useSimulation();

  const [modalAction, setModalAction] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [backendStops, setBackendStops] = useState(null);
  const [, setBackendDelays] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const trainId = selectedTrain?.trainOperationId || selectedTrain?.id;
    if (trainId && fetchTrainStops) {
      fetchTrainStops(trainId).then((stops) => {
        if (isMounted && stops && Array.isArray(stops) && stops.length > 0) {
          setBackendStops(stops);
        }
      });
    }
    if (trainId && fetchTrainDelays) {
      fetchTrainDelays(trainId).then((delays) => {
        if (isMounted && delays && Array.isArray(delays)) {
          setBackendDelays(delays);
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [selectedTrain, fetchTrainStops, fetchTrainDelays]);

  if (!selectedTrain) {
    return (
      <EmptyState
        icon={<Train className="w-8 h-8" />}
        title="No Train Selected"
        description="Please select a train from the Fleet Monitor or Live Operations view."
        actionText="Open Train Fleet"
        onAction={() => onNavigateTab && onNavigateTab('TRAINS')}
      />
    );
  }

  // Fallback simulated schedule vs actual stops
  const defaultStops = [
    { station: 'Mumbai Central (MMCT)', schArr: '--:--', schDep: '16:55', actArr: '--:--', actDep: '16:55', diff: 0, plat: '1', status: 'DEPARTED' },
    { station: 'Borivali (BVI)', schArr: '17:22', schDep: '17:24', actArr: '17:22', actDep: '17:24', diff: 0, plat: '6', status: 'DEPARTED' },
    { station: 'Surat (ST)', schArr: '19:42', schDep: '19:47', actArr: '19:42', actDep: '19:47', diff: 0, plat: '1', status: 'DEPARTED' },
    { station: 'Bharuch Junction (BH)', schArr: '20:30', schDep: '20:32', actArr: '20:32', actDep: '20:35', diff: 3, plat: '2', status: 'DEPARTED' },
    { station: 'Vadodara Junction (BRC)', schArr: '21:38', schDep: '21:48', actArr: '21:41', actDep: '21:51', diff: 3, plat: '2', status: 'DWELLING' },
    { station: 'Anand Junction (ANND)', schArr: '22:20', schDep: '22:22', actArr: '22:23', actDep: '22:25', diff: 3, plat: '3', status: 'SCHEDULED' },
    { station: 'Nadiad Junction (ND)', schArr: '22:38', schDep: '22:40', actArr: '22:41', actDep: '22:43', diff: 3, plat: '1', status: 'SCHEDULED' },
    { station: 'Ahmedabad Junction (ADI)', schArr: '23:45', schDep: '--:--', actArr: '23:48', actDep: '--:--', diff: 3, plat: '5', status: 'SCHEDULED' }
  ];

  const scheduleStops = backendStops || defaultStops;

  const handleOpenAction = (action) => {
    setModalAction(action);
    setIsModalOpen(true);
  };

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Top Header Card */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigateTab && onNavigateTab('TRAINS')}
              className="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--secondary-hover)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
              title="Back to Fleet"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-[var(--foreground)] font-mono">{selectedTrain.trainNumber}</h2>
                <span className="text-sm font-bold text-[var(--muted-foreground)]">{selectedTrain.trainName}</span>
                <PriorityBadge priority={selectedTrain.currentPriority} />
              </div>
              <p className="text-xs text-[var(--muted-foreground)] font-mono mt-0.5">
                {selectedTrain.sourceStationCode} → {selectedTrain.destinationStationCode} | Type: {selectedTrain.trainType}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <TrainStateBadge state={selectedTrain.state} />
            <DelayBadge minutes={selectedTrain.delayMinutes} />

            <div className="h-6 w-px bg-[var(--secondary)] mx-1" />

            {selectedTrain.state === 'HELD' ? (
              <button
                onClick={() => handleOpenAction('RELEASE')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-md"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Release</span>
              </button>
            ) : (
              <button
                onClick={() => handleOpenAction('HOLD')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-md"
              >
                <PauseCircle className="w-4 h-4" />
                <span>Hold</span>
              </button>
            )}

            <button
              onClick={() => handleOpenAction('PRIORITY')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--foreground)] font-semibold text-xs transition-colors cursor-pointer border border-[var(--border-strong)]"
            >
              <Sliders className="w-3.5 h-3.5 text-blue-400" />
              <span>Priority</span>
            </button>
          </div>
        </div>

        {/* Telemetry Metric Badges */}
        <Stagger stagger={0.03} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <StaggerItem className="bg-[var(--card)] p-3 rounded-xl border border-[var(--border)]">
            <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Current Location</span>
            <span className="font-mono text-xs font-bold text-blue-400 mt-1 block">
              {selectedTrain.currentStationCode} (Plat {selectedTrain.currentPlatformNumber || '1'})
            </span>
          </StaggerItem>

          <StaggerItem className="bg-[var(--card)] p-3 rounded-xl border border-[var(--border)]">
            <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Next Destination</span>
            <span className="font-mono text-xs font-bold text-purple-400 mt-1 block">
              {selectedTrain.nextStationCode}
            </span>
          </StaggerItem>

          <StaggerItem className="bg-[var(--card)] p-3 rounded-xl border border-[var(--border)]">
            <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Current Velocity</span>
            <span className="font-mono text-sm font-extrabold text-emerald-400 mt-1 block">
              <AnimatedNumber value={selectedTrain.currentSpeedKmh} /> km/h
            </span>
          </StaggerItem>

          <StaggerItem className="bg-[var(--card)] p-3 rounded-xl border border-[var(--border)]">
            <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Active Delay</span>
            <span className="font-mono text-sm font-extrabold text-amber-400 mt-1 block">
              +<AnimatedNumber value={selectedTrain.delayMinutes || 0} /> min
            </span>
          </StaggerItem>

          <StaggerItem className="bg-[var(--card)] p-3 rounded-xl border border-[var(--border)]">
            <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Track Block ID</span>
            <span className="font-mono text-xs font-bold text-[var(--muted-foreground)] mt-1 block truncate">
              {selectedTrain.currentSectionId || 'SEC-MAIN-01'}
            </span>
          </StaggerItem>

          <StaggerItem className="bg-[var(--card)] p-3 rounded-xl border border-[var(--border)]">
            <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)] block">Block Completion</span>
            <span className="font-mono text-sm font-extrabold text-cyan-400 mt-1 block">
              <AnimatedNumber value={Math.round((selectedTrain.percentThroughSection || 0) * 100)} />%
            </span>
          </StaggerItem>
        </Stagger>
      </div>

      {/* Two Column Section: Schedule vs Actual Table + Cascading Delay Explainer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Schedule vs Actual Comparison Table */}
        <div className="lg:col-span-7 bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-[var(--foreground)]">Timetable Comparison: Scheduled vs Actual</h3>
            </div>
            <button
              onClick={() => onNavigateTab && onNavigateTab('TRAIN_TIMELINE')}
              className="text-xs text-blue-400 hover:underline font-semibold cursor-pointer"
            >
              Interactive Timeline View
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[var(--muted-foreground)] font-mono uppercase text-[10px] border-b border-[var(--border)] bg-[var(--surface-sunken)]">
                  <th className="py-2.5 px-3">Station</th>
                  <th className="py-2.5 px-3">Scheduled</th>
                  <th className="py-2.5 px-3">Estimated/Actual</th>
                  <th className="py-2.5 px-3">Variance</th>
                  <th className="py-2.5 px-3">Platform</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] font-mono">
                {scheduleStops.map((stop, i) => (
                  <motion.tr
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={{ x: 2 }}
                    transition={{ duration: 0.18 }}
                    className="hover:bg-[var(--surface-sunken)]"
                  >
                    <td className="py-2.5 px-3 font-semibold text-[var(--foreground)]">{stop.station}</td>
                    <td className="py-2.5 px-3 text-[var(--muted-foreground)]">{stop.schArr} / {stop.schDep}</td>
                    <td className="py-2.5 px-3 text-[var(--foreground)]">{stop.actArr} / {stop.actDep}</td>
                    <td className="py-2.5 px-3">
                      <span className={stop.diff > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                        {stop.diff > 0 ? `+${stop.diff}m` : '0m'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[var(--muted-foreground)]">P{stop.plat}</td>
                    <td className="py-2.5 px-3 text-right">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        stop.status === 'DEPARTED' ? 'bg-emerald-950 text-emerald-400' :
                        stop.status === 'DWELLING' ? 'bg-blue-950 text-blue-300' : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'
                      }`}>
                        {stop.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (5 cols): Cascading Delay Explanation Tree & History */}
        <div className="lg:col-span-5 space-y-6">
          {/* Cascading Delay Root-Cause Tree */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-3.5">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <TrendingDown className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-[var(--foreground)]">Cascading Delay Diagnostics</h3>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1">
                <span className="text-[10px] text-amber-400 uppercase font-bold block">1. Primary Delay Injected</span>
                <p className="text-[var(--foreground)] text-xs">Signal Interlocking Glitch at Bharuch Jn (+4 min)</p>
              </div>

              <div className="flex justify-center">
                <span className="text-[var(--muted-foreground)] font-bold">↓</span>
              </div>

              <div className="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1">
                <span className="text-[10px] text-blue-400 uppercase font-bold block">2. Track Block Contention</span>
                <p className="text-[var(--foreground)] text-xs">Section S-104 held occupied for additional 280s</p>
              </div>

              <div className="flex justify-center">
                <span className="text-[var(--muted-foreground)] font-bold">↓</span>
              </div>

              <div className="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1">
                <span className="text-[10px] text-purple-400 uppercase font-bold block">3. Downstream Propagation</span>
                <p className="text-[var(--foreground)] text-xs">Train 22904 Bandra Superfast held on Loop line (+8 min)</p>
              </div>
            </div>
          </div>

          {/* Operational Decision Trail */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <History className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-[var(--foreground)]">Dispatcher Actions Log</h3>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {dispatchDecisions.filter(d => d.trainOperationId === selectedTrain.trainOperationId).length === 0 ? (
                <EmptyState
                  icon={<History className="w-6 h-6" />}
                  title="No dispatcher actions"
                  description="No manual dispatcher actions recorded"
                  className="p-6"
                />
              ) : (
                dispatchDecisions
                  .filter(d => d.trainOperationId === selectedTrain.trainOperationId)
                  .map(d => (
                    <div key={d.id} className="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[var(--foreground)] font-mono">{d.action}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)] font-mono">
                          {new Date(d.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--muted-foreground)]">{d.reason}</p>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Dialog */}
      <DispatchActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        actionType={modalAction}
        train={selectedTrain}
      />
    </PageTransition>
  );
};

export default TrainDetailPage;
