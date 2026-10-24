import { useState } from "react";
import { Activity, Search } from "lucide-react";
import { motion, PageTransition } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const EventExplorerPage = () => {
  const [search, setSearch] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('ALL');
  const [events] = useState([]);

  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      (e.trainNumber && e.trainNumber.toLowerCase().includes(search.toLowerCase())) ||
      (e.details && e.details.toLowerCase().includes(search.toLowerCase())) ||
      (e.type && e.type.toLowerCase().includes(search.toLowerCase()));

    const matchesType = eventTypeFilter === 'ALL' || e.type === eventTypeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Real-Time Operational Event Explorer</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Streaming discrete event log across trains, interlockings, dispatch interventions, and simulation ticks
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-blue-950 text-blue-300 font-bold font-mono text-xs border border-blue-800">
          ● {events.length} Events Logged
        </span>
      </div>

      {/* Filter Bar */}
      {events.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 shadow-[var(--shadow-lg)] flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search events by train, station, or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
            className="bg-[var(--card)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Event Types</option>
            <option value="TRAIN_DEPARTED">Train Departed</option>
            <option value="HEADWAY_WARNING">Headway Warning</option>
            <option value="DISPATCH_HOLD">Dispatch Hold</option>
            <option value="PLATFORM_REASSIGNED">Platform Reassigned</option>
          </select>
        </div>
      )}

      {/* Event Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-[var(--shadow-lg)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--surface-sunken)] text-[var(--muted-foreground)] font-bold uppercase tracking-wider text-[11px] border-b border-[var(--border)] font-mono">
                <th className="py-3 px-4">Event ID</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Train #</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Event Description</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8">
                    <EmptyState
                      icon={<Activity className="w-8 h-8" />}
                      title="No operational events"
                      description="No operational events logged yet. Start a simulation run to capture discrete events."
                    />
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => (
                  <motion.tr
                    key={evt.id}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={{ x: 2 }}
                    transition={{ duration: 0.18 }}
                    className="hover:bg-[var(--surface-sunken)] transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-[var(--muted-foreground)]">{evt.id}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold text-[10px] border border-blue-800">
                        {evt.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-[var(--foreground)]">{evt.trainNumber}</td>
                    <td className="py-3 px-4 text-[var(--muted-foreground)]">{evt.stationCode} ({evt.sectionCode})</td>
                    <td className="py-3 px-4 text-[var(--foreground)] font-sans">{evt.details}</td>
                    <td className="py-3 px-4 text-right text-[var(--muted-foreground)]">
                      {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageTransition>
  );
};

export default EventExplorerPage;
