import React from 'react';

export const TrainStateBadge = ({ state }) => {
  const getStyle = (s) => {
    switch (s) {
      case 'RUNNING':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80';
      case 'DELAYED':
        return 'bg-amber-950/80 text-amber-300 border-amber-700/80';
      case 'HELD':
        return 'bg-rose-950/80 text-rose-300 border-rose-700/80';
      case 'APPROACHING_STATION':
        return 'bg-blue-950/80 text-blue-300 border-blue-700/80';
      case 'DWELLING':
      case 'BOARDING':
        return 'bg-indigo-950/80 text-indigo-300 border-indigo-700/80';
      case 'COMPLETED':
      case 'ARRIVED_DESTINATION':
        return 'bg-slate-800 text-slate-300 border-slate-700';
      case 'CANCELLED':
      case 'EMERGENCY':
        return 'bg-red-950 text-red-400 border-red-800 font-extrabold';
      default:
        return 'bg-slate-800/80 text-slate-400 border-slate-700';
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border ${getStyle(state)}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        state === 'RUNNING' ? 'bg-emerald-400 animate-pulse' :
        state === 'DELAYED' ? 'bg-amber-400' :
        state === 'HELD' ? 'bg-rose-400' : 'bg-slate-400'
      }`} />
      {state ? state.replace(/_/g, ' ') : 'UNKNOWN'}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const p = Number(priority) || 3;
  const getStyle = (val) => {
    if (val === 1) return 'bg-purple-950/80 text-purple-300 border-purple-700';
    if (val === 2) return 'bg-blue-950/80 text-blue-300 border-blue-700';
    if (val === 3) return 'bg-slate-800 text-slate-300 border-slate-700';
    return 'bg-slate-900 text-slate-400 border-slate-800';
  };

  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${getStyle(p)}`}>
      P{p}
    </span>
  );
};

export const SeverityBadge = ({ severity }) => {
  const sev = String(severity || '').toUpperCase();
  const getStyle = (s) => {
    if (s === 'CRITICAL') return 'bg-rose-950 text-rose-300 border-rose-700 animate-pulse';
    if (s === 'HIGH') return 'bg-amber-950 text-amber-300 border-amber-700';
    if (s === 'MEDIUM') return 'bg-blue-950 text-blue-300 border-blue-700';
    return 'bg-slate-800 text-slate-400 border-slate-700';
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${getStyle(sev)}`}>
      {sev || 'LOW'}
    </span>
  );
};

export const DelayBadge = ({ minutes }) => {
  const m = Number(minutes) || 0;
  if (m <= 0) {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
        ON-TIME
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
      m > 15 
        ? 'bg-rose-950/80 text-rose-300 border-rose-700' 
        : 'bg-amber-950/80 text-amber-300 border-amber-700'
    }`}>
      +{m}m
    </span>
  );
};
