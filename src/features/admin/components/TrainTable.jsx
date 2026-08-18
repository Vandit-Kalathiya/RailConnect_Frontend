import React from 'react';
import { StatusBadge } from '../../../components/ui/Badge.jsx';
import { Power, Edit2 } from 'lucide-react';

export const TrainTable = ({ trains, onToggleStatus }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-4">Train No. & Name</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Route Corridors</th>
              <th className="py-3 px-4">Timings (Dep - Arr)</th>
              <th className="py-3 px-4">Frequency</th>
              <th className="py-3 px-4">Classes</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {trains.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-400">
                  No train records match your search filter
                </td>
              </tr>
            ) : (
              trains.map((train) => (
                <tr key={train.id || train.trainNumber} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-medium">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-800">
                        {train.trainNumber}
                      </span>
                      <span className="font-bold text-slate-900">{train.trainName}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-[10px]">
                      {train.type?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">
                    {train.fromStation?.city} ({train.fromStation?.code}) → {train.toStation?.city} ({train.toStation?.code})
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                    {train.departureTime} - {train.arrivalTime} ({train.duration})
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {train.runningDays ? train.runningDays.join(', ') : 'Daily'}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex gap-1 flex-wrap">
                      {train.classes?.map((c) => (
                        <span key={c.travelClass} className="font-mono text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-bold">
                          {c.travelClass}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleStatus && onToggleStatus(train)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                        title="Live Status"
                      >
                        <Power className="w-3.5 h-3.5 text-emerald-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
