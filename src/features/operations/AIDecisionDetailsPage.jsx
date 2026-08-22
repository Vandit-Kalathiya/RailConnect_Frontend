import React, { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { aiCopilotApi } from '../../api/aiCopilotApi.js';
import { 
  FileText, 
  Search, 
  Sparkles, 
  Brain, 
  Clock, 
  CheckCircle2, 
  ArrowLeft,
  Layers,
  Database
} from 'lucide-react';

export const AIDecisionDetailsPage = ({ onNavigateTab }) => {
  const { activeSimulation } = useSimulation();
  const [query, setQuery] = useState('Vadodara Anand headway delay regulation');
  const [isSearching, setIsSearching] = useState(false);
  const [precedents, setPrecedents] = useState([
    {
      id: 'INC-2025-0812',
      summary: 'Heavy rain headway disruption on Vadodara-Anand section. 12951 prioritized by holding 22904 on loop line.',
      cause: 'WEATHER_AND_HEADWAY',
      sectionCode: 'S-104 (Vadodara-Anand)',
      stationCode: 'BRC',
      resolutionApplied: 'HOLD_LOWER_PRIORITY',
      delayRecoveredMinutes: 14,
      effectivenessScore: 0.96,
      similarityScore: 0.94,
      timestamp: '2025-08-12T14:32:00Z'
    },
    {
      id: 'INC-2026-0104',
      summary: 'Platform 3 dwell overrun due to medical emergency at Bharuch. Surat MEMU reassigned to Platform 4.',
      cause: 'MEDICAL_DWELL_OVERRUN',
      sectionCode: 'PLT-BH-03',
      stationCode: 'BH',
      resolutionApplied: 'REASSIGN_PLATFORM',
      delayRecoveredMinutes: 9,
      effectivenessScore: 0.92,
      similarityScore: 0.89,
      timestamp: '2026-01-04T09:15:00Z'
    },
    {
      id: 'INC-2025-1120',
      summary: 'Signal interlocking failure at Surat North Cabin. Speed caution restriction 30 km/h applied.',
      cause: 'SIGNAL_INTERLOCKING_FAILURE',
      sectionCode: 'S-208',
      stationCode: 'ST',
      resolutionApplied: 'SPEED_RESTRICTION',
      delayRecoveredMinutes: 6,
      effectivenessScore: 0.88,
      similarityScore: 0.82,
      timestamp: '2025-11-20T18:40:00Z'
    }
  ]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const res = await aiCopilotApi.findSimilarIncidents(activeSimulation.id, query, 5);
      if (res && Array.isArray(res) && res.length > 0) {
        setPrecedents(res);
      }
    } catch (e) {
      console.warn('Backend vector search fallback');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab && onNavigateTab('AI_OPS')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Back to AI Center"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-400" />
              <h2 className="text-base font-extrabold text-white">Qdrant Vector RAG Incident Precedents</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Semantic vector search across historical railway incidents and dispatch effectiveness outcomes
            </p>
          </div>
        </div>
      </div>

      {/* Semantic Search Box */}
      <form onSubmit={handleSearch} className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search similar historical operational incidents (e.g. Signal failure at Bharuch, platform congestion)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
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
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Top Incident Matches in Operational Memory:</span>
          <span className="font-mono">{precedents.length} Precedents Retrieved</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {precedents.map((item) => (
            <div
              key={item.id}
              className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-purple-400">{item.id}</span>
                  <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-mono text-[10px] font-bold border border-purple-800">
                    {Math.round((item.similarityScore || 0.9) * 100)}% SIMILARITY
                  </span>
                </div>

                <p className="text-xs text-slate-200 leading-snug font-medium">{item.summary}</p>

                <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800 space-y-1 text-[11px] font-mono">
                  <div className="text-slate-400">Cause: <span className="text-slate-200">{item.cause}</span></div>
                  <div className="text-slate-400">Section: <span className="text-blue-300">{item.sectionCode}</span></div>
                  <div className="text-slate-400">Action: <span className="text-emerald-300 font-bold">{item.resolutionApplied}</span></div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono">
                <span className="text-emerald-400 font-bold">+{item.delayRecoveredMinutes}m Recovered</span>
                <span className="text-slate-500">Effectiveness: {Math.round(item.effectivenessScore * 100)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AIDecisionDetailsPage;
