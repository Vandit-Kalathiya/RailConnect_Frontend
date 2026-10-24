
import { Power } from "lucide-react";

export const TrainTable = ({ trains, onToggleStatus }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs transition-colors">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-4">Train No. & Name</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Route Corridors</th>
              <th className="py-3 px-4">Timings (Dep - Arr)</th>
              <th className="py-3 px-4">Frequency</th>
              <th className="py-3 px-4">Classes</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
            {trains.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-400 dark:text-slate-500">
                  No train records match your search filter
                </td>
              </tr>
            ) : (
              trains.map((train) => (
                <tr key={train.id || train.trainNumber} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3.5 px-4 font-medium">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                        {train.trainNumber}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">{train.trainName}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/70 px-2 py-0.5 rounded-full text-[10px]">
                      {(train.trainType || train.type || 'EXPRESS')?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                    {train.fromStation?.city || train.sourceStationCode || 'ADI'} ({train.fromStation?.code || train.sourceStationCode || 'ADI'}) → {train.toStation?.city || train.destinationStationCode || 'MMCT'} ({train.toStation?.code || train.destinationStationCode || 'MMCT'})
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                    {train.departureTime || '06:00'} - {train.arrivalTime || '12:00'} {train.duration ? `(${train.duration})` : ''}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                    {Array.isArray(train.runningDays) ? train.runningDays.join(', ') : (train.runsOnDays || 'Daily')}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex gap-1 flex-wrap">
                      {train.classes ? (
                        train.classes.map((c) => (
                          <span key={c.travelClass} className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700">
                            {c.travelClass}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-500 font-mono">
                          {train.totalCoaches ? `${train.totalCoaches} Coaches` : 'Standard Rake'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleStatus && onToggleStatus(train)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                        title="Live Status"
                      >
                        <Power className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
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
