import React, { useState, useEffect } from 'react';
import { aiService } from '../../services/api/ai.service.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Sparkles, Bot, AlertCircle } from 'lucide-react';

export function AiProviderStatusBadge({ className = '' }) {
  const { isAuthenticated } = useAuth();
  const [providerData, setProviderData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    aiService
      .getProviderStatus()
      .then((res) => {
        setProviderData(res?.data || res || null);
      })
      .catch(() => setProviderData(null))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-mono animate-pulse ${className}`}>
        <Bot className="w-3.5 h-3.5" />
        <span>Loading AI Provider...</span>
      </div>
    );
  }

  const activeProvider = providerData?.activeProvider || 'GEMINI';
  const activeModel = providerData?.activeModel || 'gemini-2.0-flash';
  const isHealthy = activeProvider !== 'NONE';

  if (!isHealthy) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium ${className}`}>
        <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
        <span>No AI Provider Configured</span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 text-xs font-medium shadow-2xs ${className}`}>
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
      </span>
      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
      <span className="font-bold">{activeProvider}</span>
      <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400 pl-1 border-l border-blue-200 dark:border-blue-800">
        {activeModel}
      </span>
    </div>
  );
}

export default AiProviderStatusBadge;
