import { useState } from 'react';
import { useSimulation } from '../../context/useSimulation.js';
import { Calendar, Clock, Sliders, Play, X, Train, AlertCircle } from 'lucide-react';

export const ScheduleSimulationTrainModal = ({ isOpen, onClose }) => {
  const { scheduleTrainInSimulation, activeTrains } = useSimulation();

  const todayStr = new Date().toISOString().split('T')[0];
  const [trainNumber, setTrainNumber] = useState('20901');
  const [journeyDate, setJourneyDate] = useState(todayStr);
  const [priority, setPriority] = useState(1);
  const [autoStartIfPast, setAutoStartIfPast] = useState(true);
  const [departureTimeOverride, setDepartureTimeOverride] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorText('');

    if (!trainNumber.trim()) {
      setErrorText('Please enter a valid train number.');
      return;
    }

    setIsSubmitting(true);
    try {
      await scheduleTrainInSimulation({
        trainNumber: trainNumber.trim(),
        journeyDate,
        priority: Number(priority),
        autoStartIfPast: Boolean(autoStartIfPast),
        departureTimeOverride: departureTimeOverride.trim() || undefined
      });
      onClose();
    } catch (err) {
      setErrorText(err.message || 'Failed to place train onto simulation network.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityOptions = [
    { value: 1, label: 'P1 — Highest (Vande Bharat / Rajdhani VIP Express)' },
    { value: 2, label: 'P2 — High (Mail / Superfast Express)' },
    { value: 3, label: 'P3 — Normal (Passenger / Intercity)' },
    { value: 4, label: 'P4 — Low (Parcel / Military Special)' },
    { value: 5, label: 'P5 — Lowest (Goods / Freight Consignment)' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#0F172A] border border-slate-700/80 rounded-2xl w-full max-w-lg p-5 text-slate-100 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-500/50 flex items-center justify-center text-blue-400">
              <Train className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Schedule Train into Track Network</h3>
              <p className="text-[11px] text-slate-400">Place catalog train onto live discrete-event simulation radar</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorText && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorText}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Train Number (5 Digits) *
              </label>
              <input
                type="text"
                required
                maxLength={5}
                value={trainNumber}
                onChange={(e) => setTrainNumber(e.target.value)}
                placeholder="e.g. 20901"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500"
              />
              <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400">
                <span>Quick:</span>
                {['20901', '12952', '12009', '22961'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setTrainNumber(num)}
                    className="text-blue-400 hover:underline cursor-pointer font-mono"
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Journey Date
              </label>
              <input
                type="date"
                required
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Corridor Dispatch Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              {priorityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Departure Time Override (Optional)
              </label>
              <input
                type="time"
                value={departureTimeOverride}
                onChange={(e) => setDepartureTimeOverride(e.target.value)}
                placeholder="HH:mm"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="pt-4 flex items-center gap-2">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoStartIfPast}
                  onChange={(e) => setAutoStartIfPast(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[var(--border-strong)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--primary)]" />
              </label>
              <span className="text-xs text-[var(--muted-foreground)] font-medium">
                Auto-start if past departure
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md transition-colors disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isSubmitting ? 'Scheduling onto Grid…' : 'Schedule Train'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleSimulationTrainModal;
