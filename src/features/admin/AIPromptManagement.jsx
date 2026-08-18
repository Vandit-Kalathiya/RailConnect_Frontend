import React, { useState } from 'react';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Bot, Sparkles, Sliders, Cpu, Activity, Play, Check } from 'lucide-react';

export const AIPromptManagement = () => {
  const { showToast } = useNotification();
  const [provider, setProvider] = useState('GEMINI');
  const [temperature, setTemperature] = useState(0.3);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [testInput, setTestInput] = useState('Which train to Mumbai has confirmed seats?');
  const [testOutput, setTestOutput] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  const prompts = [
    { id: 'PR-1', name: 'Travel Copilot Assistant', version: 'v2.4', model: 'Gemini 2.0 Flash', status: 'ACTIVE', latency: '120ms', accuracy: '98.8%' },
    { id: 'PR-2', name: 'Waitlist Confirmation Forecaster', version: 'v3.1', model: 'Custom XGBoost + LLM', status: 'ACTIVE', latency: '45ms', accuracy: '96.4%' },
    { id: 'PR-3', name: 'Smart Seat & Berth Allotment', version: 'v1.8', model: 'Gemini 2.0 Flash', status: 'ACTIVE', latency: '80ms', accuracy: '99.1%' }
  ];

  const handleTestPrompt = () => {
    setIsTesting(true);
    setTimeout(() => {
      setTestOutput(
        `AI Response (${provider} - Temp: ${temperature}):\n\nFound 18 direct trains between Ahmedabad (ADI) and Mumbai Central (MMCT). Vande Bharat Express (20902) has 48 confirmed Chair Car seats available departing at 15:00 today. Duration: 5h 25m.`
      );
      setIsTesting(false);
      showToast('success', 'Model Test Completed', 'Response generated with 98.4% confidence score.');
    }, 600);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    showToast('success', 'AI Configuration Saved', 'Provider parameters and active prompts synchronized.');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">AI Prompt Engineering & Model Studio</h3>
          <p className="text-xs text-slate-500">Manage prompt templates, token budgets, temperature tuning, and fallback LLMs</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-bold flex items-center gap-1">
            <Activity className="w-3.5 h-3.5" /> 120ms Avg Latency
          </span>
        </div>
      </div>

      {/* Prompts Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-3.5 bg-slate-50 text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200">
          Active Production System Prompts
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50/50">
              <th className="p-3.5">Prompt Name</th>
              <th className="p-3.5">Version</th>
              <th className="p-3.5">Inference Engine</th>
              <th className="p-3.5">Latency SLA</th>
              <th className="p-3.5">Accuracy</th>
              <th className="p-3.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {prompts.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/80">
                <td className="p-3.5 font-bold text-blue-700">{p.name}</td>
                <td className="p-3.5 font-mono text-slate-600">{p.version}</td>
                <td className="p-3.5 font-medium">{p.model}</td>
                <td className="p-3.5 font-mono text-emerald-600 font-bold">{p.latency}</td>
                <td className="p-3.5 font-bold text-emerald-600">{p.accuracy}</td>
                <td className="p-3.5 text-right">
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    {p.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* LLM Provider Configuration & Live Playground */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Provider Settings */}
        <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <Sliders className="w-4 h-4 text-blue-600" /> Model Hyperparameters
          </h4>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Primary LLM Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full bg-slate-50 text-xs text-slate-900 border border-slate-200 rounded-xl p-2.5 outline-none cursor-pointer focus:border-blue-600"
            >
              <option value="GEMINI">Google Gemini 2.0 Flash (Recommended)</option>
              <option value="OPENAI">OpenAI GPT-4o Mini</option>
              <option value="CLAUDE">Anthropic Claude 3.5 Sonnet</option>
              <option value="LOCAL_OLLAMA">Local DeepSeek-R1 (Self-Hosted Fallback)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-700 font-semibold">Temperature (Creativity vs Determinism)</span>
              <span className="text-blue-600 font-mono font-bold">{temperature}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-700 font-semibold">Max Output Tokens</span>
              <span className="text-emerald-600 font-mono font-bold">{maxTokens} tokens</span>
            </div>
            <input
              type="range"
              min="256"
              max="4096"
              step="128"
              value={maxTokens}
              onChange={(e) => setMaxTokens(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <Button type="submit" variant="primary" size="sm">
            Save Model Parameters
          </Button>
        </form>

        {/* Test Playground */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <Play className="w-4 h-4 text-emerald-600" /> Interactive Prompt Sandbox
            </h4>

            <textarea
              rows={3}
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder="Type test query here..."
              className="w-full bg-slate-50 text-xs text-slate-900 border border-slate-200 rounded-xl p-3 outline-none focus:border-blue-600 focus:bg-white"
            />

            <Button
              variant="secondary"
              size="sm"
              isLoading={isTesting}
              onClick={handleTestPrompt}
              leftIcon={<Sparkles className="w-3.5 h-3.5 text-blue-600" />}
            >
              Test Model Execution
            </Button>

            {testOutput && (
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs font-mono text-slate-800 whitespace-pre-wrap">
                {testOutput}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
