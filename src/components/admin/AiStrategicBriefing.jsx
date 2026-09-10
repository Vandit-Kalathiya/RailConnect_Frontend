import React, { useState, useEffect } from 'react';
import { aiService } from '../../services/api/ai.service.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Sparkles, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader.jsx';

export function AiStrategicBriefing({ className = '' }) {
  const { isAuthenticated } = useAuth();
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    aiService
      .getOperationalInsights()
      .then((res) => {
        setInsights(res?.data || res || null);
      })
      .catch(() => setInsights(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInsights();
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className={`p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-xs ${className}`}>
        <div className="flex justify-between items-center">
          <SkeletonLoader className="h-6 w-1/3 rounded" />
          <SkeletonLoader className="h-6 w-20 rounded" />
        </div>
        <SkeletonLoader className="h-16 w-full rounded-xl" />
        <SkeletonLoader className="h-20 w-full rounded-xl" />
      </div>
    );
  }

  if (!insights) {
    return (
      <div className={`p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-2 shadow-xs ${className}`}>
        <Sparkles className="w-6 h-6 text-slate-400 mx-auto" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
          AI Operational Strategic Briefing
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Live neural operational telemetry is momentarily calibrating.
        </p>
        <button
          onClick={fetchInsights}
          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Briefing Sync</span>
        </button>
      </div>
    );
  }

  const efficiencyScore = Math.round((insights.networkEfficiencyScore ?? 0.94) * 100);

  return (
    <div className={`rc-card p-6 bg-gradient-to-br from-blue-50/50 via-white to-blue-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 shadow-xs space-y-5 ${className}`}>
      {/* Header & Efficiency Gauge */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              AI Operational Strategic Copilot
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Grounded real-time analysis across network dispatch & telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchInsights}
            className="p-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            title="Refresh AI Analysis"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <div className="text-right bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 rounded-2xl shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              Network Efficiency
            </span>
            <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono leading-tight">
              {efficiencyScore}%
            </div>
          </div>
        </div>
      </div>

      {/* Summary Narrative */}
      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium bg-white/70 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
        {insights.summary}
      </p>

      {/* Bottleneck Alert */}
      {insights.topBottleneckCorridor && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Critical Bottleneck Alert:</strong>{' '}
            <span>{insights.topBottleneckCorridor}</span>
          </div>
        </div>
      )}

      {/* Actionable Recommendations List */}
      {insights.actionableRecommendations?.length > 0 && (
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Recommended Dispatch Actions
          </h4>
          <ul className="space-y-2">
            {insights.actionableRecommendations.map((rec, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 bg-white/60 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50"
              >
                <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default AiStrategicBriefing;
