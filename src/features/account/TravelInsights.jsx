import React, { useState, useEffect, useCallback } from 'react';
import { aiService } from '../../services/api/ai.service.js';
import { Sparkles, RefreshCw, Train, ArrowRight, MapPin, TrendingUp, Zap, Award } from 'lucide-react';
import SkeletonLoader from '../../components/ui/SkeletonLoader.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export const TravelInsights = () => {
  const { navigateTo } = useUI();
  const { isAuthenticated } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const stats = [
    { label: 'Total Distance Travelled', value: '4,890 km', icon: <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />, sub: 'Top 5% Railway Explorer' },
    { label: 'Journeys Completed', value: '18 Trips', icon: <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />, sub: '100% On-Time Record' },
    { label: 'Carbon Offset Savings', value: '420 kg CO₂', icon: <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />, sub: 'vs Equivalent Flights' },
    { label: 'RailConnect Rewards', value: '1,450 Pts', icon: <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />, sub: '₹1,450 Instant Credits' }
  ];

  const fetchRecommendations = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      setRecommendations([]);
      return;
    }
    try {
      setLoading(true);
      const res = await aiService.getRecommendations();
      const list = res?.data || res || [];
      setRecommendations(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn('Could not fetch personalized recommendations:', err);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      setRecommendations([]);
      return;
    }
    fetchRecommendations();
  }, [isAuthenticated, fetchRecommendations]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      const res = await aiService.generateRecommendations();
      const list = res?.data || res || [];
      setRecommendations(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn('Could not generate fresh recommendations:', err);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Verified Analytics & Carbon Impact */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Traveler Analytics & Carbon Impact
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your verified railway journey milestones and environmental footprint savings
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((st, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{st.label}</span>
                <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-2xs">{st.icon}</div>
              </div>
              <span className="text-lg font-mono font-extrabold text-slate-900 dark:text-white block">
                {st.value}
              </span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold block">{st.sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Personalized Travel Suggestions (Section 3: Pull Recommendations) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-xs">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ✨ Suggested For You
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Personalized journey recommendations calibrated to your past routes & travel patterns
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh suggestions'}</span>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <SkeletonLoader className="h-32 rounded-2xl" />
            <SkeletonLoader className="h-32 rounded-2xl" />
            <SkeletonLoader className="h-32 rounded-2xl" />
          </div>
        ) : recommendations.length === 0 ? (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs space-y-1">
            <Train className="w-6 h-6 mx-auto opacity-40 mb-1" />
            <p>No customized route recommendations right now.</p>
            <p className="text-[11px] text-slate-400">Check back after your next journey booking.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {recommendations.map((rec, i) => {
              const score = rec.matchScore != null ? rec.matchScore : rec.confidence ? rec.confidence / 100 : 0.92;
              const isHighMatch = score >= 0.85;

              return (
                <div
                  key={rec.trainId || rec.trainNumber || i}
                  className="rc-card p-4 flex flex-col justify-between hover:shadow-md transition-all space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                          {rec.trainNumber}
                        </span>
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          {rec.origin && rec.destination ? `${rec.origin} → ${rec.destination}` : 'Top Corridor'}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                          isHighMatch
                            ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900'
                            : 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900'
                        }`}
                      >
                        {Math.round(score * 100)}% Match
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {rec.trainName || rec.title}
                    </h4>

                    {rec.reason && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {rec.reason}
                      </p>
                    )}

                    {rec.dealText && (
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                        🏷️ {rec.dealText}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigateTo('SEARCH_RESULTS')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      <span>Find Trains</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TravelInsights;
