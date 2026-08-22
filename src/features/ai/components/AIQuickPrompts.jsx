import React from 'react';

export const AIQuickPrompts = ({ onSelectPrompt }) => {
  const quickPrompts = [
    { label: 'Fastest train to Mumbai', icon: '🚄' },
    { label: 'Tatkal AC quota rules', icon: '⚡' },
    { label: 'Check WL 18 confirmation', icon: '📊' },
    { label: 'Zero-deduction refund policy', icon: '🔄' },
    { label: 'Senior citizen lower berth booking', icon: '🧓' }
  ];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 mr-1">
        Try Asking:
      </span>
      {quickPrompts.map((chip, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => onSelectPrompt(chip.label)}
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/70 hover:border-blue-300 dark:hover:border-blue-700 border border-slate-200/80 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 transition-all cursor-pointer shadow-2xs"
        >
          <span>{chip.icon}</span>
          <span>{chip.label}</span>
        </button>
      ))}
    </div>
  );
};
