import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';

const RISK_CONFIG = {
  LOW: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-500/30',
    icon: ShieldCheck,
    label: 'On Time'
  },
  MEDIUM: {
    bg: 'bg-amber-500/10 dark:bg-amber-500/20',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-500/30',
    icon: AlertTriangle,
    label: 'Moderate Delay Risk'
  },
  HIGH: {
    bg: 'bg-rose-500/10 dark:bg-rose-500/20',
    text: 'text-rose-700 dark:text-rose-400',
    border: 'border-rose-500/30',
    icon: AlertOctagon,
    label: 'High Delay Risk'
  },
  CRITICAL: {
    bg: 'bg-rose-500/15 dark:bg-rose-500/25',
    text: 'text-rose-700 dark:text-rose-300 font-semibold',
    border: 'border-rose-500/40',
    icon: AlertOctagon,
    label: 'Critical Delay Risk'
  }
};

export function DelayRiskBadge({
  risk = 'LOW',
  estimatedDelayMinutes = 0,
  onTimeProbability,
  showProbability = false,
  className = ''
}) {
  const normalizedRisk = (risk || 'LOW').toUpperCase();
  const config = RISK_CONFIG[normalizedRisk] || RISK_CONFIG.LOW;
  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>
        {estimatedDelayMinutes > 0
          ? `~${estimatedDelayMinutes}m delay expected`
          : config.label}
      </span>
      {showProbability && onTimeProbability != null && (
        <span className="opacity-75 text-[10px] pl-1 border-l border-current/30 font-mono">
          {Math.round(onTimeProbability * 100)}%
        </span>
      )}
    </div>
  );
}

export default DelayRiskBadge;
