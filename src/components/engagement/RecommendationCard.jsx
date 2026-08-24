import React, { useRef, useEffect } from 'react';
import { Clock, ShieldAlert, Sparkles, ArrowRight, X, HelpCircle, RefreshCw } from 'lucide-react';
import { useOnScreen } from '../../hooks/useOnScreen.js';
import { engagementService } from '../../services/api/engagement.service.js';

const CATEGORY_CONFIG = {
  DELAY_IMPACT: {
    label: 'Delay Assist',
    icon: Clock,
    borderClass: 'border-l-4 border-l-amber-500',
    bgClass: 'bg-amber-500/5 dark:bg-amber-500/10',
    iconColor: 'text-amber-500'
  },
  WAITLIST_PROMOTION: {
    label: 'Seat Confirmed',
    icon: Sparkles,
    borderClass: 'border-l-4 border-l-emerald-500',
    bgClass: 'bg-emerald-500/5 dark:bg-emerald-500/10',
    iconColor: 'text-emerald-500'
  },
  ABANDONED_SEAT_HOLD: {
    label: 'Expiring Hold',
    icon: ShieldAlert,
    borderClass: 'border-l-4 border-l-blue-500',
    bgClass: 'bg-blue-500/5 dark:bg-blue-500/10',
    iconColor: 'text-blue-500'
  },
  POST_CANCELLATION_REBOOK: {
    label: 'Rebook Alternative',
    icon: RefreshCw,
    borderClass: 'border-l-4 border-l-purple-500',
    bgClass: 'bg-purple-500/5 dark:bg-purple-500/10',
    iconColor: 'text-purple-500'
  },
  POST_JOURNEY_REVIEW: {
    label: 'Trip Feedback',
    icon: Sparkles,
    borderClass: 'border-l-4 border-l-slate-400',
    bgClass: 'bg-slate-500/5 dark:bg-slate-500/10',
    iconColor: 'text-slate-400'
  }
};

export function RecommendationCard({ recommendation, onAction, onDismiss, onExplain }) {
  const cardRef = useRef(null);
  const isVisible = useOnScreen(cardRef, { threshold: 0.6 });
  const impressionRecorded = useRef(false);

  const config = CATEGORY_CONFIG[recommendation?.category] || CATEGORY_CONFIG.DELAY_IMPACT;
  const CategoryIcon = config.icon;

  // Closed-loop impression feedback
  useEffect(() => {
    if (isVisible && !impressionRecorded.current && recommendation?.id) {
      engagementService.recordImpression(recommendation.id);
      impressionRecorded.current = true;
    }
  }, [isVisible, recommendation?.id]);

  const handleCtaClick = (e) => {
    e.stopPropagation();
    if (recommendation?.id) {
      engagementService.recordClick(recommendation.id);
    }
    if (onAction) onAction(recommendation);
  };

  const handleDismiss = (e) => {
    e.stopPropagation();
    if (recommendation?.id) {
      engagementService.recordDismiss(recommendation.id);
    }
    if (onDismiss) onDismiss(recommendation.id);
  };

  const handleExplain = (e) => {
    e.stopPropagation();
    if (onExplain && recommendation?.id) {
      onExplain(recommendation.id);
    }
  };

  if (!recommendation) return null;

  return (
    <div
      ref={cardRef}
      className={`rc-card p-4 transition-all duration-200 hover:shadow-md relative overflow-hidden flex flex-col justify-between ${config.borderClass} ${config.bgClass}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`p-1.5 rounded-lg bg-surface-card dark:bg-slate-800 shadow-2xs ${config.iconColor}`}>
              <CategoryIcon className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-text-title dark:text-slate-200">
              {config.label}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleExplain}
              title="Why am I seeing this?"
              className="p-1 rounded-md text-text-muted hover:text-text-title dark:hover:text-white transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              title="Dismiss suggestion"
              className="p-1 rounded-md text-text-muted hover:text-rose-500 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h4 className="mt-2.5 text-sm font-semibold text-text-title dark:text-white leading-snug">
          {recommendation.title}
        </h4>
        <p className="mt-1 text-xs text-text-body dark:text-slate-300 line-clamp-2 leading-relaxed">
          {recommendation.body}
        </p>

        {recommendation.reason && (
          <p className="mt-2 text-[11px] text-text-muted dark:text-slate-400 italic">
            💡 {recommendation.reason}
          </p>
        )}
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-border-subtle/40 dark:border-slate-700/40 flex justify-end">
        <button
          type="button"
          onClick={handleCtaClick}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          View Details <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default RecommendationCard;
