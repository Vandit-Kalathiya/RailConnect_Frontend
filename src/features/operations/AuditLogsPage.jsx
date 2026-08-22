import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { FileText, Search, ShieldCheck } from 'lucide-react';

export const AuditLogsPage = () => {
  const { dispatchDecisions } = useSimulation();
  const [search, setSearch] = useState('');

  const auditEvents = [
    {
      id: 'AUD-8821',
      actor: 'OPERATOR (Vandit)',
      action: 'HOLD_TRAIN',
      resource: 'Train 22904 @ Platform 4 Anand',
      correlationId: 'rc-9a81f-44a',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 180000).toISOString()
    },
    {
      id: 'AUD-8820',
      actor: 'AI_AUTONOMOUS_COPILOT',
      action: 'RECOMMEND_PLATFORM_REASSIGN',
      resource: 'Train 69112 @ Platform 4 Bharuch',
      correlationId: 'rc-7b22a-18b',
      status: 'QUEUED_FOR_APPROVAL',
      timestamp: new Date(Date.now() - 360000).toISOString()
    },
    {
      id: 'AUD-8819',
      actor: 'SYSTEM_SCHEDULER',
      action: 'TIMETABLE_HORIZON_SYNTHESIZE',
      resource: 'Simulation Scenario ADI-MMCT',
      correlationId: 'rc-1c49e-02c',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 1440000).toISOString()
    }
  ];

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
          ● Immutable Audit Trail
        </span>
      </div>

      {/* Table */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800 font-mono">
                <th className="py-3 px-4">Audit ID</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Resource</th>
                <th className="py-3 px-4">Correlation ID</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {auditEvents.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-300">{evt.id}</td>
                  <td className="py-3.5 px-4 text-white font-bold">{evt.actor}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-bold text-[10px] border border-blue-800">
                      {evt.action}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 font-sans">{evt.resource}</td>
                  <td className="py-3.5 px-4 text-slate-400">{evt.correlationId}</td>
                  <td className="py-3.5 px-4">
                    <span className="text-emerald-400 font-bold">● {evt.status}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-500">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogsPage;
