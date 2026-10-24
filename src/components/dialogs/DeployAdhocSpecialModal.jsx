import { useState } from 'react';
import { useSimulation } from '../../context/useSimulation.js';
import { Zap, X, AlertCircle, Plus, Trash2, Train } from 'lucide-react';

export const DeployAdhocSpecialModal = ({ isOpen, onClose }) => {
  const { deployAdhocTrain } = useSimulation();

  const [trainNumber, setTrainNumber] = useState('09001');
  const [trainName, setTrainName] = useState('Festival Special Superfast');
  const [trainType, setTrainType] = useState('SPECIAL');
  const [sourceStationCode, setSourceStationCode] = useState('MMCT');
  const [destinationStationCode, setDestinationStationCode] = useState('NDLS');
  const [priority, setPriority] = useState(2);
  const [intermediateStops, setIntermediateStops] = useState(['ST', 'BRC', 'RTM', 'KOTA']);
  const [newStopInput, setNewStopInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');

  if (!isOpen) return null;

  const handleAddStop = (e) => {
    e.preventDefault();
    const clean = newStopInput.trim().toUpperCase();
    if (clean && !intermediateStops.includes(clean)) {
      setIntermediateStops([...intermediateStops, clean]);
      setNewStopInput('');
    }
  };

  const handleRemoveStop = (stopCode) => {
    setIntermediateStops(intermediateStops.filter((s) => s !== stopCode));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorText('');

    if (!trainNumber.trim()) {
      setErrorText('Please enter train number.');
      return;
    }

    setIsSubmitting(true);
    try {
      await deployAdhocTrain({
        trainNumber: trainNumber.trim(),
        trainName: trainName.trim(),
        trainType,
        sourceStationCode: sourceStationCode.trim().toUpperCase(),
        destinationStationCode: destinationStationCode.trim().toUpperCase(),
        priority: Number(priority),
        intermediateStops
      });
      onClose();
    } catch (err) {
      setErrorText(err.message || 'Failed to deploy ad-hoc special train.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#0F172A] border border-slate-700/80 rounded-2xl w-full max-w-lg p-5 text-slate-100 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-600/30 border border-rose-500/50 flex items-center justify-center text-rose-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Deploy Ad-Hoc Special Train</h3>
              <p className="text-[11px] text-slate-400">Emergency, Relief, or Holiday Festival rake deployment</p>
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
                Train Number *
              </label>
              <input
                type="text"
                required
                value={trainNumber}
                onChange={(e) => setTrainNumber(e.target.value)}
                placeholder="e.g. 09001"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Special Category
              </label>
              <select
                value={trainType}
                onChange={(e) => setTrainType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              >
                <option value="SPECIAL">Holiday / Festival Special</option>
                <option value="SUPERFAST">Emergency Relief Superfast</option>
                <option value="EXPRESS">Military / Shramik Express</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Train Service Name *
            </label>
            <input
              type="text"
              required
              value={trainName}
              onChange={(e) => setTrainName(e.target.value)}
              placeholder="e.g. Festival Special Superfast"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Source Code
              </label>
              <input
                type="text"
                required
                value={sourceStationCode}
                onChange={(e) => setSourceStationCode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-rose-500 uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Destination Code
              </label>
              <input
                type="text"
                required
                value={destinationStationCode}
                onChange={(e) => setDestinationStationCode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-rose-500 uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-bold"
              >
                <option value="1">P1 (VIP / Emergency)</option>
                <option value="2">P2 (High Priority)</option>
                <option value="3">P3 (Normal)</option>
              </select>
            </div>
          </div>

          {/* Intermediate Stops */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Intermediate Stops Along Corridor
            </label>
            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-900 border border-slate-700 rounded-xl min-h-[42px] items-center">
              {intermediateStops.map((stop) => (
                <span
                  key={stop}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-600 text-xs font-mono font-bold text-blue-300"
                >
                  {stop}
                  <button
                    type="button"
                    onClick={() => handleRemoveStop(stop)}
                    className="hover:text-rose-400 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}

              <div className="flex items-center gap-1 ml-auto">
                <input
                  type="text"
                  maxLength={5}
                  placeholder="Code (e.g. BRC)"
                  value={newStopInput}
                  onChange={(e) => setNewStopInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddStop(e);
                    }
                  }}
                  className="w-24 bg-slate-800 border border-slate-600 rounded-lg px-2 py-0.5 text-xs text-white uppercase font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddStop}
                  className="px-2 py-0.5 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>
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
              className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md transition-colors disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>{isSubmitting ? 'Deploying Special…' : 'Deploy Special Train'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DeployAdhocSpecialModal;
