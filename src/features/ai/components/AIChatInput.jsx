import React from 'react';
import { Send, Sparkles } from 'lucide-react';
import { AIQuickPrompts } from './AIQuickPrompts.jsx';

export const AIChatInput = ({
  inputValue,
  setInputValue,
  onSendMessage,
  isTyping,
  textareaRef
}) => {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <div className="shrink-0 p-2.5 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200/90 dark:border-slate-800 space-y-2 sm:space-y-3 transition-colors">
      {/* Quick Prompts Carousel Bar */}
      <AIQuickPrompts onSelectPrompt={onSendMessage} />

      {/* Main Input Field */}
      <div className="relative flex items-center bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100/80 dark:hover:bg-slate-800 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-600 dark:focus-within:border-blue-500 border border-slate-200/90 dark:border-slate-700 rounded-2xl p-1.5 transition-all shadow-2xs">
        <textarea
          ref={textareaRef}
          rows={1}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about train routes, seat probabilities, Tatkal rules..."
          className="w-full resize-none bg-transparent px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none max-h-32 leading-relaxed"
          style={{ minHeight: '40px' }}
        />

        <button
          type="button"
          onClick={() => onSendMessage()}
          disabled={!inputValue.trim() || isTyping}
          className={`p-2.5 rounded-xl transition-all flex items-center justify-center shrink-0 cursor-pointer ${
            inputValue.trim() && !isTyping
              ? 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white shadow-md shadow-blue-500/25 active:scale-95'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
          }`}
          title="Send Query"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* AI Intelligence Footer Guarantee */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 px-1">
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          Real-time PRS Gateway sync powered by Gemini 2.0 Flash
        </span>
        <span className="hidden sm:inline">Press Enter ↵ to send</span>
      </div>
    </div>
  );
};
