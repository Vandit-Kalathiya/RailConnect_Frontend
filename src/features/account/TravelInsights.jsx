import { useCallback, useState } from 'react';
import { useAsyncResource } from '../../hooks/useAsyncResource.js';
import { aiService } from '../../services/api/ai.service.js';
import { useAuth } from '../../context/useAuth.js';
import { Button } from '../../components/ui/Button.jsx';
import { Skeleton, SkeletonText, EmptyState } from '../../components/ui/SkeletonLoader.jsx';
import { Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';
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
  return <section className="rc-card p-6 space-y-5" aria-labelledby="travel-insights-title"><header className="flex flex-wrap gap-4 justify-between items-center"><div><h2 id="travel-insights-title" className="text-xl font-serif font-semibold text-balance">Ideas for your next journey</h2><p className="text-sm text-slate-500 mt-1 text-pretty">Suggestions based on your travel preferences.</p></div><Button variant="secondary" onClick={regenerate} isLoading={refreshing} disabled={loading}>Refresh suggestions</Button></header>{actionError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{actionError}</p>}{loading ? <div role="status" aria-label="Loading journey suggestions" className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"><Skeleton rounded="rounded-lg" className="h-4 w-2/5" /><SkeletonText lines={2} /></div>)}</div> : error ? <EmptyState title="Suggestions are unavailable" actionText="Try again" onAction={refresh} /> : !data?.length ? <EmptyState title="No suggestions yet" description="Your journey ideas will appear here when available." /> : <Stagger stagger={0.04} className="space-y-3">{data.map((item, index) => <StaggerItem key={item.id || index}><MotionCard className="p-4 rounded-xl border border-slate-200 dark:border-slate-800"><h3 className="font-medium">{item.title || item.trainName || 'Journey suggestion'}</h3><p className="text-sm text-slate-500 mt-2">{item.description || item.reason || item.explanation || 'Open train search to compare current routes and availability.'}</p></MotionCard></StaggerItem>)}</Stagger>}</section>;
}
