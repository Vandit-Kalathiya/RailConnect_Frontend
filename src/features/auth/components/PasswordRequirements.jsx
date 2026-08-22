import React from 'react';
import { Check, X } from 'lucide-react';
import { evaluatePasswordRequirements } from '../utils/validation.js';

export const PasswordRequirements = ({ password = '' }) => {
  const requirements = evaluatePasswordRequirements(password);

  return (
    <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 space-y-2 animate-fade-in text-left">
      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
        Password Policy Requirements:
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
        {requirements.map((req) => (
          <div
            key={req.id}
            className={`flex items-center gap-1.5 transition-colors ${
              req.satisfied ? 'text-emerald-400 font-medium' : 'text-slate-500'
            }`}
          >
            {req.satisfied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <div className="w-3.5 h-3.5 rounded-full border border-slate-600 flex items-center justify-center shrink-0">
                <span className="w-1 h-1 rounded-full bg-slate-600" />
              </div>
            )}
            <span>{req.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordRequirements;
