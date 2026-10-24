import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { TrainStateBadge, DelayBadge, PriorityBadge } from '../../components/common/StatusBadges.jsx';
import { DispatchActionModal } from '../../components/dialogs/DispatchActionModal.jsx';
import { Train, Search, ArrowUpDown, Sliders, Eye, PlayCircle, PauseCircle } from "lucide-react";
import { motion, PageTransition } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const TrainMonitoringPage = ({ onNavigateTab, onSelectTrain }) => {
  const { activeTrains, setSelectedTrain } = useSimulation();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [delayThreshold, setDelayThreshold] = useState(0); // 0 = all, 5, 15, 30
  const [sortField, setSortField] = useState('trainNumber');
  const [sortAsc, setSortAsc] = useState(true);

  const [modalAction, setModalAction] = useState(null);
  const [actionTrain, setActionTrain] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredTrains = activeTrains.filter((train) => {
    const matchesSearch =
      train.trainNumber.toLowerCase().includes(search.toLowerCase()) ||
      train.trainName.toLowerCase().includes(search.toLowerCase()) ||
      train.sourceStationCode.toLowerCase().includes(search.toLowerCase()) ||
      train.destinationStationCode.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || train.state === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || train.currentPriority === Number(priorityFilter);
    const matchesDelay = (train.delayMinutes || 0) >= delayThreshold;

    return matchesSearch && matchesStatus && matchesPriority && matchesDelay;
  });

  const sortedTrains = [...filteredTrains].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const openAction = (action, train, e) => {
    e.stopPropagation();
    setActionTrain(train);
    setModalAction(action);
    setIsModalOpen(true);
  };

  const handleRowClick = (train) => {
    setSelectedTrain(train);
    if (onSelectTrain) onSelectTrain(train);
    if (onNavigateTab) onNavigateTab('TRAIN_DETAIL');
  };

  return (
    <PageTransition className="space-y-5 text-[var(--foreground)]">
      {/* Header & Controls Bar */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[var(--shadow-lg)]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[var(--border)]">
          <div>
            <div className="flex items-center gap-2">
              <Train className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-extrabold text-[var(--foreground)]">Active Train Fleet Monitoring</h2>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Live tracking grid across all running, scheduled, delayed, and held trains
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-[var(--muted-foreground)]">Showing:</span>
            <span className="px-2.5 py-1 rounded-lg bg-blue-950 text-blue-300 font-bold border border-blue-800">
              {sortedTrains.length} / {activeTrains.length} Trains
            </span>
          </div>
        </div>

        {/* Multi-Criteria Filter Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search train #, name, stations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All States</option>
              <option value="RUNNING">Running</option>
              <option value="DELAYED">Delayed</option>
              <option value="HELD">Held</option>
              <option value="APPROACHING_STATION">Approaching Station</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Priorities</option>
              <option value="1">Priority 1 (Rajdhani / Vande Bharat)</option>
              <option value="2">Priority 2 (Shatabdi / Superfast)</option>
              <option value="3">Priority 3 (Mail / Express)</option>
              <option value="4">Priority 4 (Passenger / Freight)</option>
            </select>
          </div>

          {/* Delay Threshold */}
          <div>
            <select
              value={delayThreshold}
              onChange={(e) => setDelayThreshold(Number(e.target.value))}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
            >
              <option value="0">Any Delay Duration</option>
              <option value="5">Delayed &gt; 5 min</option>
              <option value="15">Delayed &gt; 15 min (Major)</option>
              <option value="30">Delayed &gt; 30 min (Severe)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Grid Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-[var(--shadow-lg)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--surface-sunken)] text-[var(--muted-foreground)] font-bold uppercase tracking-wider text-[11px] border-b border-[var(--border)]">
                <th onClick={() => handleSort('trainNumber')} className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)]">
                  <div className="flex items-center gap-1.5">
                    <span>Train #</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4">Name & Route</th>
                <th onClick={() => handleSort('currentPriority')} className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)]">
                  <div className="flex items-center gap-1.5">
                    <span>Priority</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th onClick={() => handleSort('state')} className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)]">
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4">Current Station / Section</th>
                <th onClick={() => handleSort('currentSpeedKmh')} className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)]">
                  <div className="flex items-center gap-1.5">
                    <span>Speed</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th onClick={() => handleSort('delayMinutes')} className="py-3 px-4 cursor-pointer hover:text-[var(--foreground)]">
                  <div className="flex items-center gap-1.5">
                    <span>Delay</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right">Dispatch Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {sortedTrains.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-6">
                    <EmptyState
                      icon={<Train className="w-8 h-8" />}
                      title="No trains match"
                      description="No trains found matching the selected filters."
                    />
                  </td>
                </tr>
              ) : (
                sortedTrains.map((train) => (
                  <motion.tr
                    key={train.trainOperationId}
                    onClick={() => handleRowClick(train)}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={{ x: 2 }}
                    transition={{ duration: 0.18 }}
                    className="hover:bg-[var(--surface-sunken)] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono font-extrabold text-[var(--foreground)]">
                      {train.trainNumber}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-[var(--foreground)]">{train.trainName}</div>
                      <div className="text-[11px] text-[var(--muted-foreground)] font-mono">
                        {train.sourceStationCode} → {train.destinationStationCode}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <PriorityBadge priority={train.currentPriority} />
                    </td>

                    <td className="py-3 px-4">
                      <TrainStateBadge state={train.state} />
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-mono text-[var(--muted-foreground)]">{train.currentStationCode} (Plat {train.currentPlatformNumber || '1'})</div>
                      <div className="text-[10px] text-[var(--muted-foreground)] font-mono">Next: {train.nextStationCode}</div>
                    </td>

                    <td className="py-3 px-4 font-mono text-[var(--muted-foreground)]">
                      {Math.round(train.currentSpeedKmh)} km/h
                    </td>

                    <td className="py-3 px-4">
                      <DelayBadge minutes={train.delayMinutes} />
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {train.state === 'HELD' ? (
                          <button
                            onClick={(e) => openAction('RELEASE', train, e)}
                            className="p-1.5 rounded-lg bg-emerald-950 text-emerald-400 hover:bg-emerald-900 border border-emerald-800 transition-colors cursor-pointer"
                            title="Release Train"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={(e) => openAction('HOLD', train, e)}
                            className="p-1.5 rounded-lg bg-rose-950 text-rose-400 hover:bg-rose-900 border border-rose-800 transition-colors cursor-pointer"
                            title="Hold Train"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={(e) => openAction('PRIORITY', train, e)}
                          className="p-1.5 rounded-lg bg-[var(--secondary)] text-[var(--muted-foreground)] hover:bg-[var(--secondary-hover)] transition-colors cursor-pointer"
                          title="Change Priority"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleRowClick(train)}
                          className="p-1.5 rounded-lg bg-blue-950 text-blue-400 hover:bg-blue-900 border border-blue-800 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Dialog */}
      <DispatchActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        actionType={modalAction}
        train={actionTrain}
      />
    </PageTransition>
  );
};

export default TrainMonitoringPage;
