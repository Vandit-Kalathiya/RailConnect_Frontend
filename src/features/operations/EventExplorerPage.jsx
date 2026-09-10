import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { Activity, Search, Filter, ArrowUpDown } from 'lucide-react';

export const EventExplorerPage = () => {
  const [search, setSearch] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('ALL');
  const [events, setEvents] = useState([]);

  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      (e.trainNumber && e.trainNumber.toLowerCase().includes(search.toLowerCase())) ||
      (e.details && e.details.toLowerCase().includes(search.toLowerCase())) ||
      (e.type && e.type.toLowerCase().includes(search.toLowerCase()));

    const matchesType = eventTypeFilter === 'ALL' || e.type === eventTypeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-white">Real-Time Operational Event Explorer</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Streaming discrete event log across trains, interlockings, dispatch interventions, and simulation ticks
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-blue-950 text-blue-300 font-bold font-mono text-xs border border-blue-800">
          ● {events.length} Events Logged
        </span>
      </div>

      {/* Filter Bar */}
      {events.length > 0 && (
        <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search events by train, station, or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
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
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800 font-mono">
                <th className="py-3 px-4">Event ID</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Train #</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Event Description</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 text-xs">
                    No operational events logged yet. Start a simulation run to capture discrete events.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-300">{evt.id}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold text-[10px] border border-blue-800">
                        {evt.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-white">{evt.trainNumber}</td>
                    <td className="py-3 px-4 text-slate-400">{evt.stationCode} ({evt.sectionCode})</td>
                    <td className="py-3 px-4 text-slate-200 font-sans">{evt.details}</td>
                    <td className="py-3 px-4 text-right text-slate-500">
                      {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EventExplorerPage;
