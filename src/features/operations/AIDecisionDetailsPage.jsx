import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { aiCopilotApi } from '../../api/aiCopilotApi.js';
import { Search, Sparkles, ArrowLeft, Database } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';
import { EmptyState, SkeletonCardGrid } from '../../components/ui/SkeletonLoader.jsx';

export const AIDecisionDetailsPage = ({ onNavigateTab }) => {
  const { activeSimulation } = useSimulation();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [precedents, setPrecedents] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const res = await aiCopilotApi.findSimilarIncidents(activeSimulation.id, query, 5);
      if (res && Array.isArray(res)) {
        setPrecedents(res);
      }
    } catch (e) {
      console.warn('Backend vector search note:', e.message);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab && onNavigateTab('AI_OPS')}
            className="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            title="Back to AI Center"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-400" />
              <h2 className="text-base font-extrabold text-[var(--foreground)]">Qdrant Vector RAG Incident Precedents</h2>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Semantic vector search across historical railway incidents and dispatch effectiveness outcomes
            </p>
          </div>
        </div>
      </div>

      {/* Semantic Search Box */}
      <form onSubmit={handleSearch} className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 shadow-[var(--shadow-lg)] flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search similar historical operational incidents (e.g. Signal failure at Bharuch, platform congestion)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[var(--card)] border border-[var(--border-strong)] rounded-xl pl-10 pr-3 py-2.5 text-xs text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-blue-500 font-medium"
          />
        </div>
        <button
          type="submit"
          disabled={isSearching}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-2 shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isSearching ? 'Querying Qdrant...' : 'Vector Search'}</span>
        </button>
      </form>

      {/* Precedents Grid */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
          <span>Top Incident Matches in Operational Memory:</span>
          <span className="font-mono">{precedents.length} Precedents Retrieved</span>
        </div>

        {isSearching ? (
          <SkeletonCardGrid count={3} />
        ) : precedents.length === 0 ? (
          <EmptyState
            icon={<Database className="w-8 h-8" />}
            title="No precedents retrieved"
            description="Enter a search term above to query similar historical incident precedents from the Qdrant vector store."
          />
        ) : (
          <Stagger stagger={0.03} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {precedents.map((item) => (
              <StaggerItem key={item.id}>
              <MotionCard
                className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-3 flex flex-col justify-between h-full"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-purple-400">{item.id}</span>
                    <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-mono text-[10px] font-bold border border-purple-800">
                      {Math.round((item.similarityScore || 0.9) * 100)}% SIMILARITY
                    </span>
                  </div>

                  <p className="text-xs text-[var(--foreground)] leading-snug font-medium">{item.summary}</p>

                  <div className="p-2.5 bg-[var(--surface-sunken)] rounded-xl border border-[var(--border)] space-y-1 text-[11px] font-mono">
                    <div className="text-[var(--muted-foreground)]">Cause: <span className="text-[var(--foreground)]">{item.cause}</span></div>
                    <div className="text-[var(--muted-foreground)]">Section: <span className="text-blue-300">{item.sectionCode}</span></div>
                    <div className="text-[var(--muted-foreground)]">Action: <span className="text-emerald-300 font-bold">{item.resolutionApplied}</span></div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-[11px] font-mono">
                  <span className="text-emerald-400 font-bold">+{item.delayRecoveredMinutes}m Recovered</span>
                  <span className="text-[var(--muted-foreground)]">Effectiveness: {Math.round(item.effectivenessScore * 100)}%</span>
                </div>
              </MotionCard>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </PageTransition>
  );
};

export default AIDecisionDetailsPage;
