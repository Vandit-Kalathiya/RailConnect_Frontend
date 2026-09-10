import React, { useState, useEffect, useCallback } from 'react';
import { engagementService } from '../../services/api/engagement.service.js';
import { RecommendationCard } from './RecommendationCard.jsx';
import { RecommendationExplanationModal } from './RecommendationExplanationModal.jsx';
import { Sparkles, RefreshCw } from 'lucide-react';
import SkeletonLoader from '../ui/SkeletonLoader.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function ForYouPanel({ onSelectRecommendation, className = '' }) {
  const { navigateTo } = useUI();
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [explainingId, setExplainingId] = useState(null);

  const fetchFeed = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      setItems([]);
      return;
    }
    try {
      setLoading(true);
      const res = await engagementService.getMyRecommendations(0, 6);
      const content = res?.data?.content || res?.content || [];
      setItems(Array.isArray(content) ? content : []);
    } catch (err) {
      console.warn('Could not load recommendation feed:', err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      setItems([]);
      return;
    }
    fetchFeed();
  }, [isAuthenticated, fetchFeed]);

  const handleDismiss = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAction = (item) => {
    if (onSelectRecommendation) {
      onSelectRecommendation(item);
      return;
    }
    // Default action navigation
    if (item.category === 'DELAY_IMPACT' || item.category === 'POST_JOURNEY_REVIEW') {
      navigateTo('MY_TRIPS');
    } else if (item.category === 'WAITLIST_PROMOTION' || item.category === 'POST_CANCELLATION_REBOOK') {
      navigateTo('SEARCH_RESULTS');
    } else {
      navigateTo('AI_COPILOT');
    }
  };

  if (loading) {
    return (
      <div className={`my-6 space-y-3 ${className}`}>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Smart Rail Assist</h3>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            For You
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <SkeletonLoader className="h-36 rounded-2xl" />
          <SkeletonLoader className="h-36 rounded-2xl" />
          <SkeletonLoader className="h-36 rounded-2xl hidden lg:block" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section className={`my-6 space-y-3.5 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Smart Rail Assist</h3>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            For You
          </span>
        </div>

        <button
          type="button"
          onClick={fetchFeed}
          className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 transition-colors cursor-pointer"
          title="Refresh Feed"
        >
          <RefreshCw className="w-3 h-3" />
          <span className="text-[11px] font-medium">Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {items.map((item) => (
          <RecommendationCard
            key={item.id}
            recommendation={item}
            onAction={handleAction}
            onDismiss={handleDismiss}
            onExplain={(id) => setExplainingId(id)}
          />
        ))}
      </div>

      <RecommendationExplanationModal
        isOpen={Boolean(explainingId)}
        onClose={() => setExplainingId(null)}
        recommendationId={explainingId}
      />
    </section>
  );
}

export default ForYouPanel;
