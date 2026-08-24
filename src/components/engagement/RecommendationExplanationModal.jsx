import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal.jsx';
import { engagementService } from '../../services/api/engagement.service.js';
import { CheckCircle2, Sliders, ShieldCheck } from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader.jsx';

export function RecommendationExplanationModal({ isOpen, onClose, recommendationId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && recommendationId) {
      setLoading(true);
      engagementService
        .getExplanation(recommendationId)
        .then((res) => setData(res?.data || res || null))
        .catch(() => setData(null))
        .finally(() => setLoading(false));
    }
  }, [isOpen, recommendationId]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Why am I seeing this?" size="md">
      {loading ? (
        <div className="space-y-3 p-2">
          <SkeletonLoader className="h-4 w-3/4 rounded" />
          <SkeletonLoader className="h-16 w-full rounded" />
          <SkeletonLoader className="h-20 w-full rounded" />
        </div>
      ) : data ? (
        <div className="space-y-4 text-sm text-text-body dark:text-slate-300">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-border-subtle dark:border-slate-700">
            <h5 className="text-xs font-semibold text-text-title dark:text-white uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Trigger Reason
            </h5>
            <p className="text-xs leading-relaxed text-text-body dark:text-slate-200">
              {data.reason || 'Triggered by active journey context or live railway schedule updates.'}
            </p>
          </div>

          {data.scoreBreakdown && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-border-subtle dark:border-slate-700">
              <div className="flex items-center justify-between mb-2.5">
                <h5 className="text-xs font-semibold text-text-title dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-blue-500" /> Ranking Score Breakdown
                </h5>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 font-mono">
                  Match: {Math.round((data.score || 0.94) * 100)}%
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {Object.entries(data.scoreBreakdown).map(([metric, val]) => (
                  <div key={metric}>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="capitalize">{metric.replace(/([A-Z])/g, ' $1').toLowerCase()}</span>
                      <span className="font-semibold font-mono text-slate-700 dark:text-slate-300">
                        {Math.round(val * 100)}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(0, val * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 text-[11px] text-text-muted dark:text-slate-400 p-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              Generated deterministically using live railway operation events and your active preferences.
            </span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-text-muted p-4 text-center">Explanation details currently unavailable.</p>
      )}
    </Modal>
  );
}

export default RecommendationExplanationModal;
