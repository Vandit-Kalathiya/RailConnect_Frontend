import React, { useState, useEffect } from 'react';
import { aiService } from '../../services/api/ai.service.js';
import { TrendingUp, Sparkles } from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader.jsx';

export function SurgePricingCallout({ trainId, travelClass, travelDate, className = '' }) {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!trainId || !travelClass) return;

    let isMounted = true;
    setLoading(true);

    aiService
      .predictPrice({
        trainId,
        travelClass,
        travelDate: travelDate || new Date().toISOString().split('T')[0]
      })
      .then((res) => {
        if (isMounted) {
          setPrediction(res?.data || res || null);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch surge pricing prediction:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [trainId, travelClass, travelDate]);

  if (loading) {
    return (
      <div className={`p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 ${className}`}>
        <div className="flex items-center gap-2">
          <SkeletonLoader className="h-4 w-4 rounded-full" />
          <SkeletonLoader className="h-3 w-40 rounded" />
        </div>
        <SkeletonLoader className="h-3 w-3/4 rounded" />
      </div>
    );
  }

  if (!prediction) return null;

  const { demandLevel, surgeMultiplier, recommendation, predictedFare, baseFare } = prediction;

  if (!demandLevel || demandLevel === 'LOW') {
    return (
      <div className={`rc-card p-3.5 flex items-start gap-2.5 text-xs bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/20 ${className}`}>
        <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-emerald-800 dark:text-emerald-300">
            Standard Base Fare Active (Low Demand)
          </p>
          <p className="text-text-muted dark:text-slate-400 leading-relaxed">
            {recommendation || 'Seats are in healthy supply at base IRCTC PRS tariffs.'}
          </p>
        </div>
      </div>
    );
  }

  const surgePercent = surgeMultiplier && surgeMultiplier > 1 ? Math.round((surgeMultiplier - 1) * 100) : 0;

  return (
    <div className={`rc-card p-3.5 flex items-start gap-2.5 text-xs bg-amber-500/5 dark:bg-amber-500/10 border-amber-500/30 ${className}`}>
      <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-bold text-text-title dark:text-white">
            {demandLevel} Demand Corridors
            {surgePercent > 0 ? ` — ${surgePercent}% above base fare` : ''}
          </p>
          {baseFare && predictedFare && (
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              (Base: ₹{baseFare} → Predicted: ₹{predictedFare})
            </span>
          )}
        </div>
        {recommendation && (
          <p className="text-text-muted dark:text-slate-300 leading-relaxed">
            {recommendation}
          </p>
        )}
      </div>
    </div>
  );
}

export default SurgePricingCallout;
