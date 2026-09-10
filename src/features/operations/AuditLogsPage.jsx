import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { FileText, Search, ShieldCheck } from 'lucide-react';

export const AuditLogsPage = () => {
  const { dispatchDecisions } = useSimulation();
  const [search, setSearch] = useState('');

  const auditEvents = dispatchDecisions || [];

  const filteredEvents = auditEvents.filter((evt) => {
    const term = search.toLowerCase();
    return (
      (evt.id && evt.id.toLowerCase().includes(term)) ||
      (evt.actor && evt.actor.toLowerCase().includes(term)) ||
      (evt.action && evt.action.toLowerCase().includes(term)) ||
      (evt.trainNumber && evt.trainNumber.toLowerCase().includes(term)) ||
      (evt.reason && evt.reason.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-white">System Security & Dispatch Audit Logs</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable trace log of all human operator commands, AI recommendations, and timetable mutations
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-blue-950 text-blue-300 font-bold font-mono text-xs border border-blue-800">
          ● {auditEvents.length} Audit Events Recorded
        </span>
      </div>

      {/* Search Input */}
      {auditEvents.length > 0 && (
        <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-4 shadow-xl">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search audit trail by actor, action, or train..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800 font-mono">
                <th className="py-3 px-4">Audit ID</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target / Reason</th>
                <th className="py-3 px-4">Simulation ID</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 text-xs">
                    No operator dispatch commands or audit events recorded in database for this scenario.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-300">{evt.id}</td>
                    <td className="py-3.5 px-4 text-white font-bold">{evt.actor || 'OPERATOR'}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold text-[10px] border border-blue-800">
                        {evt.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-sans">
                      {evt.trainNumber ? `Train ${evt.trainNumber}` : ''} {evt.reason ? `(${evt.reason})` : ''}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 truncate max-w-[150px]">{evt.simulationId || '--'}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-emerald-400 font-bold">● SUCCESS</span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-500">
                      {evt.createdAt ? new Date(evt.createdAt).toLocaleTimeString() : '--'}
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

export default AuditLogsPage;
