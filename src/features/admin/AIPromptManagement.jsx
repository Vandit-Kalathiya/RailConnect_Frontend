import React, { useState } from 'react';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Select } from '../../components/ui/Input.jsx';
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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI Prompt Engineering & Model Studio</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Manage prompt templates, token budgets, temperature tuning, and fallback LLMs</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-900 px-3 py-1 rounded-full font-bold flex items-center gap-1">
            <Activity className="w-3.5 h-3.5" /> 120ms Avg Latency
          </span>
        </div>
      </div>

      {/* Prompts Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs transition-colors">
        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
          Active Production System Prompts
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold bg-slate-50/50 dark:bg-slate-800/40">
              <th className="p-3.5">Prompt Name</th>
              <th className="p-3.5">Version</th>
              <th className="p-3.5">Inference Engine</th>
              <th className="p-3.5">Latency SLA</th>
              <th className="p-3.5">Accuracy</th>
              <th className="p-3.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
            {prompts.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                <td className="p-3.5 font-bold text-blue-700 dark:text-blue-400">{p.name}</td>
                <td className="p-3.5 font-mono text-slate-600 dark:text-slate-400">{p.version}</td>
                <td className="p-3.5 font-medium">{p.model}</td>
                <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">{p.latency}</td>
                <td className="p-3.5 font-bold text-emerald-600 dark:text-emerald-400">{p.accuracy}</td>
                <td className="p-3.5 text-right">
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-900 px-2 py-0.5 rounded-full">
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
        <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-xs transition-colors">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Model Hyperparameters
          </h4>

          <div>
            <Select
              label="Primary LLM Provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              options={[
                { value: 'GEMINI', label: 'Google Gemini 2.0 Flash', badge: 'Recommended', sublabel: 'Low latency & multimodal' },
                { value: 'OPENAI', label: 'OpenAI GPT-4o Mini', badge: 'Fast', sublabel: 'General reasoning' },
                { value: 'CLAUDE', label: 'Anthropic Claude 3.5 Sonnet', sublabel: 'Complex analysis' },
                { value: 'LOCAL_OLLAMA', label: 'Local DeepSeek-R1', badge: 'Self-Hosted', sublabel: 'Privacy air-gapped fallback' }
              ]}
              leftIcon={<Cpu className="w-4 h-4 text-blue-500" />}
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-700 dark:text-slate-300 font-semibold">Temperature (Creativity vs Determinism)</span>
              <span className="text-blue-600 dark:text-blue-400 font-mono font-bold">{temperature}</span>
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
              <span className="text-slate-700 dark:text-slate-300 font-semibold">Max Output Tokens</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">{maxTokens} tokens</span>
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 shadow-xs flex flex-col justify-between transition-colors">
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
              <Play className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Interactive Prompt Sandbox
            </h4>

            <textarea
              rows={3}
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder="Type test query here..."
              className="w-full bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800"
            />

            <Button
              variant="secondary"
              size="sm"
              isLoading={isTesting}
              onClick={handleTestPrompt}
              leftIcon={<Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
            >
              Test Model Execution
            </Button>

            {testOutput && (
              <div className="bg-slate-50 dark:bg-slate-800/80 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {testOutput}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
