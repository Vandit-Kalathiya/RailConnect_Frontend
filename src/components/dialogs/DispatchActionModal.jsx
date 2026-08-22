import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { AlertTriangle, Clock, ShieldCheck, X } from 'lucide-react';

export const DispatchActionModal = ({ isOpen, onClose, actionType, train }) => {
  const { holdTrain, releaseTrain, assignPlatform, changePriority, injectDelay } = useSimulation();

  const [holdDuration, setHoldDuration] = useState(300); // 5 min
  const [platformId, setPlatformId] = useState('PLT-02');
  const [newPriority, setNewPriority] = useState(1);
  const [delayMinutes, setDelayMinutes] = useState(5);
  const [delayCause, setDelayCause] = useState('SIGNAL_FAILURE');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !train) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (actionType === 'HOLD') {
        await holdTrain(train.trainOperationId, holdDuration, reason || 'Manual dispatch hold');
      } else if (actionType === 'RELEASE') {
        await releaseTrain(train.trainOperationId, reason || 'Manual release by operator');
      } else if (actionType === 'PLATFORM') {
        await assignPlatform(train.trainOperationId, platformId, reason || `Platform reassigned to ${platformId}`);
      } else if (actionType === 'PRIORITY') {
        await changePriority(train.trainOperationId, newPriority, reason || `Priority adjusted to P${newPriority}`);
      } else if (actionType === 'DELAY') {
        await injectDelay(train.trainOperationId, delayMinutes, delayCause);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getActionTitle = () => {
    switch (actionType) {
      case 'HOLD': return `Hold Train ${train.trainNumber}`;
      case 'RELEASE': return `Release Train ${train.trainNumber}`;
      case 'PLATFORM': return `Reassign Platform for Train ${train.trainNumber}`;
      case 'PRIORITY': return `Change Priority for Train ${train.trainNumber}`;
      case 'DELAY': return `Inject Simulation Delay on Train ${train.trainNumber}`;
      default: return 'Dispatch Action';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#0F172A] border border-slate-700/80 rounded-2xl w-full max-w-md p-5 text-slate-100 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-500/50 flex items-center justify-center text-blue-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{getActionTitle()}</h3>
              <p className="text-[11px] text-slate-400 font-mono">{train.trainName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {actionType === 'HOLD' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Hold Duration (seconds)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[120, 300, 600, 900].map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setHoldDuration(dur)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                        holdDuration === dur
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {dur / 60}m
                    </button>
                  ))}
                </div>
              </div>

              {/* Safety Impact Preview */}
              <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-amber-400">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Predicted Operational Impact</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Holding Train {train.trainNumber} for {holdDuration / 60} min clears track block ahead. 
                  Expected delay increment: +{holdDuration / 60}m.
                </p>
              </div>
            </>
          )}

          {actionType === 'PLATFORM' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Target Platform
              </label>
              <select
                value={platformId}
                onChange={(e) => setPlatformId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="PLT-01">Platform 1 (Main Line)</option>
                <option value="PLT-02">Platform 2 (Main Line)</option>
                <option value="PLT-03">Platform 3 (Loop Line)</option>
                <option value="PLT-04">Platform 4 (Loop Line)</option>
              </select>
            </div>
          )}

          {actionType === 'PRIORITY' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                New Priority Level (1 = Highest, 6 = Lowest)
              </label>
              <div className="grid grid-cols-6 gap-1.5">
                {[1, 2, 3, 4, 5, 6].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setNewPriority(p)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                      newPriority === p
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    P{p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {actionType === 'DELAY' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Injected Delay Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={delayMinutes}
                  onChange={(e) => setDelayMinutes(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Delay Root Cause
                </label>
                <select
                  value={delayCause}
                  onChange={(e) => setDelayCause(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="SIGNAL_FAILURE">Signal Interlocking Failure</option>
                  <option value="TRACK_MAINTENANCE">Emergency Track Maintenance</option>
                  <option value="LOCOMOTIVE_FAULT">Traction / Engine Trouble</option>
                  <option value="WEATHER">Adverse Weather / Waterlogging</option>
                  <option value="OVERCROWDING">Excessive Station Boarding Dwell</option>
                </select>
              </div>
            </div>
          )}

          {/* Reason Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Operational Log / Dispatch Reasoning
            </label>
            <input
              type="text"
              placeholder="e.g., Clearance for Rajdhani overtake, signal reset"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all shadow-md cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Dispatching...' : 'Confirm Command'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DispatchActionModal;
