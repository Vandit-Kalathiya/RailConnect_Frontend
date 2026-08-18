import React from 'react';
import { Bot, Sparkles, ArrowRight, Lightbulb, MessageSquare } from 'lucide-react';
import { useUI } from '../../../context/UIContext.jsx';
import { Button } from '../../../components/ui/Button.jsx';

export const AICopilotBanner = () => {
  const { navigateTo } = useUI();

  const prompts = [
    'Fastest train to Mumbai with AC seat availability?',
    'Tatkal quota opening timings for AC Chair Car?',
    'Chances of WL 18 confirmation on Gujarat Mail?',
    'Senior citizen lower berth booking rules?'
  ];

  return (
    <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-blue-950 text-white rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
      {/* Glow Orbs */}
      <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-blue-500/15 via-indigo-500/10 to-transparent pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold backdrop-blur-md border border-white/10">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dedicated Gemini 2.0 Flash AI Intelligence</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Meet Your Personal Railway Architect & AI Travel Copilot
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            Ask complex travel questions in everyday natural language. From predicting waitlist chart upgrades to discovering alternate connecting routes and coach seat advice, our AI workspace delivers answers with stored thread history.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigateTo('AI_COPILOT')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="bg-white hover:bg-slate-100 text-slate-900 border-none font-bold shadow-lg"
            >
              Open Dedicated AI Copilot Workspace
            </Button>
          </div>
        </div>

        {/* Right Interactive Sample Queries */}
        <div className="lg:col-span-5 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 space-y-3 shadow-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 pb-1 border-b border-white/10">
            <Lightbulb className="w-4 h-4" />
            <span>Ask Copilot Anything:</span>
          </div>

          <div className="space-y-2">
            {prompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => navigateTo('AI_COPILOT')}
                className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-xs text-slate-200 hover:text-white transition-all flex items-center justify-between group cursor-pointer"
              >
                <span className="truncate pr-2">"{p}"</span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:translate-x-1 transition-transform shrink-0" />
              </button>
            ))}
          </div>

          <div className="text-[10px] text-slate-400 text-center pt-1">
            Real-time PRS Gateway sync with full conversation history
          </div>
        </div>
      </div>
    </div>
  );
};
