import React, { useState } from 'react';
import { 
  Bot, 
  User, 
  Sparkles, 
  Copy, 
  Check, 
  TrendingUp, 
  Clock, 
  ShieldCheck, 
  ArrowRight 
} from 'lucide-react';
import { AITrainRecommendationCard } from './AITrainRecommendationCard.jsx';

export const AIChatMessage = ({ message, onQuickQuery }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isUser = message.sender === 'USER';

  return (
    <div
      className={`flex gap-3 sm:gap-4 ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      } items-start group`}
    >
      {/* Sender Avatar Icon */}
      <div
        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
          isUser
            ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white'
            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Message Bubble & Addons */}
      <div
        className={`space-y-2 max-w-[85%] sm:max-w-[78%] ${
          isUser ? 'items-end text-right' : 'items-start text-left'
        }`}
      >
        {/* Main Text Container */}
        <div
          className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
            isUser
              ? 'bg-blue-600 dark:bg-blue-500 text-white rounded-tr-xs shadow-md shadow-blue-500/15'
              : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800 rounded-tl-xs shadow-xs'
          }`}
        >
          {/* AI Confidence / Model pill */}
          {!isUser && message.meta && (
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-bold">
                <Sparkles className="w-3 h-3 text-amber-500" />
                {message.meta.model || 'Gemini 2.0 Flash'}
              </span>
              <span>•</span>
              <span>Confidence: {message.meta.confidence || 98}%</span>
              <span>•</span>
              <span className="font-mono">{message.meta.latency || '78ms'}</span>
            </div>
          )}

          <p className="whitespace-pre-line break-words">{message.text}</p>

          {/* Embedded Train Recommendation Card if payload exists */}
          {!isUser && message.trainPayload && (
            <div className="mt-3">
              <AITrainRecommendationCard train={message.trainPayload} />
            </div>
          )}

          {/* Tools Executed by LLM Inference (Section 2.2) */}
          {!isUser && message.toolsExecuted && message.toolsExecuted.length > 0 && (
            <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
              {message.toolsExecuted.map((tool, idx) => {
                const toolName = String(tool);
                const label =
                  toolName.includes('search') || toolName.includes('Schedule')
                    ? '🔍 Checked live schedules'
                    : toolName.includes('Inventory') || toolName.includes('Seat') || toolName.includes('Availability')
                    ? '🔍 Verified seat availability'
                    : toolName.includes('Fare') || toolName.includes('Price')
                    ? '⚡ Calculated live dynamic fare'
                    : `🔍 Tool: ${toolName.replace(/([A-Z])/g, ' $1').trim()}`;

                return (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800 text-[10px] font-medium text-blue-700 dark:text-blue-300 font-mono"
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          )}

          {/* Waitlist Probability Gauge if present */}
          {!isUser && message.probabilityGauge && (
            <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Historical Confirmation Rate
                </span>
                <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                  {message.probabilityGauge.rate || message.probabilityGauge.percentage || 94}%
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${message.probabilityGauge.rate || message.probabilityGauge.percentage || 94}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {message.probabilityGauge.summary ||
                  'Based on IRCTC chart history from the last 180 days for this train and route.'}
              </p>
            </div>
          )}
        </div>

        {/* Message Meta (Timestamp & Copy Action) */}
        <div
          className={`flex items-center gap-2 px-1 text-[10px] text-slate-400 dark:text-slate-500 ${
            isUser ? 'justify-end' : 'justify-start'
          }`}
        >
          <span>{message.timestamp}</span>
          {!isUser && (
            <button
              type="button"
              onClick={handleCopy}
              className="opacity-0 group-hover:opacity-100 hover:text-slate-700 dark:hover:text-slate-300 transition-all flex items-center gap-0.5 cursor-pointer ml-1"
              title="Copy message"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Dynamic Follow-up Suggestions from AI */}
        {!isUser && message.followUps && message.followUps.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {message.followUps.map((suggestion, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onQuickQuery(suggestion)}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>{suggestion}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
