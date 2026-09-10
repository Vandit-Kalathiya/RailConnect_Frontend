import React, { useState } from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { useBooking } from '../../context/BookingContext.jsx';
import { Bot, Sparkles } from 'lucide-react';

export const FloatingAICopilotButton = () => {
  const { currentView, navigateTo } = useUI();
  const { resetBookingFlow } = useBooking();
  const [isHovered, setIsHovered] = useState(false);

  // If already on the full AI Copilot assistant view, do not display the floating button
  if (currentView === 'AI_COPILOT') {
    return null;
  }

  const handleClick = () => {
    resetBookingFlow();
    navigateTo('AI_COPILOT');
  };

  return (
    <div 
      className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 flex items-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        onClick={handleClick}
        className="group relative flex items-center gap-2.5 px-3.5 py-2.5 md:px-4 md:py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 text-white shadow-xl shadow-blue-600/30 hover:shadow-2xl hover:shadow-blue-500/40 border border-white/25 dark:border-white/15 backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        aria-label="Open RailConnect AI Copilot"
        title="Ask RailConnect AI Travel Copilot"
      >
        {/* Ambient Pulse Glow */}
        <span className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-400 opacity-35 blur-sm group-hover:opacity-75 transition duration-300 animate-pulse pointer-events-none" />

        {/* Icon with rotating sparkles effect */}
        <div className="relative flex items-center justify-center shrink-0">
          <Bot className="w-5 h-5 md:w-5.5 md:h-5.5 text-white" />
          <Sparkles className="w-3 h-3 text-amber-300 absolute -top-1.5 -right-1.5 animate-bounce" />
        </div>

        {/* Label & Chip */}
        <div className="relative flex items-center gap-1.5 overflow-hidden select-none">
          <span className="text-xs md:text-sm font-bold tracking-tight text-white whitespace-nowrap">
            AI Copilot
          </span>
          <span className="hidden lg:inline-flex items-center text-[10px] font-semibold bg-white/20 text-white px-1.5 py-0.5 rounded-full border border-white/20">
            Gemini
          </span>
        </div>

        {/* Status indicator dot */}
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
        </span>
      </button>
    </div>
  );
};

export default FloatingAICopilotButton;
