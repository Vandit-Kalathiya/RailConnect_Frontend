import { useCallback, useState } from 'react';
import { useAsyncResource } from '../../hooks/useAsyncResource.js';
import { aiService } from '../../services/api/ai.service.js';
import { useAuth } from '../../context/useAuth.js';
import { Button } from '../../components/ui/Button.jsx';
import { SkeletonLoader, EmptyState } from '../../components/ui/SkeletonLoader.jsx';
export function TravelInsights() {
  const { isAuthenticated } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [actionError, setActionError] = useState('');
  const load = useCallback(async () => {
    const response = await aiService.getRecommendations();
    const items = response?.data || response;
    return Array.isArray(items) ? items : [];
  }, []);
  const { data, loading, error, refresh } = useAsyncResource(load, { enabled: isAuthenticated });
  async function regenerate() {
    setRefreshing(true);
    setActionError('');
    try { await aiService.generateRecommendations(); refresh(); }
    catch { setActionError('Suggestions could not be refreshed. Please try again.'); }
    finally { setRefreshing(false); }
  }
  return <section className="rc-card p-6 space-y-5" aria-labelledby="travel-insights-title"><header className="flex flex-wrap gap-4 justify-between items-center"><div><h2 id="travel-insights-title" className="text-lg font-semibold text-balance">Ideas for your next journey</h2><p className="text-sm text-slate-500 mt-1 text-pretty">Suggestions based on your travel preferences.</p></div><Button variant="secondary" onClick={regenerate} isLoading={refreshing} disabled={loading}>Refresh suggestions</Button></header>{actionError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{actionError}</p>}{loading ? <SkeletonLoader className="h-32 rounded-xl" /> : error ? <EmptyState title="Suggestions are unavailable" actionText="Try again" onAction={refresh} /> : !data?.length ? <p className="text-sm text-slate-500">No suggestions yet. Your journey ideas will appear here when available.</p> : <ul className="space-y-3">{data.map((item, index) => <li key={item.id || index} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800"><h3 className="font-medium">{item.title || item.trainName || 'Journey suggestion'}</h3><p className="text-sm text-slate-500 mt-2">{item.description || item.reason || item.explanation || 'Open train search to compare current routes and availability.'}</p></li>)}</ul>}</section>;
}
