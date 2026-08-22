import React from 'react';
import { useUI } from '../../../context/UIContext.jsx';
import { 
  Train, 
  ShieldCheck, 
  Lock, 
  Zap, 
  Sparkles, 
  Sun, 
  Moon, 
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';

export const AuthLayout = ({ children, title, subtitle, badgeText = 'Secure Authentication', backView = 'HOME' }) => {
  const { navigateTo, theme, toggleTheme } = useUI();

  return (
    <div className="min-h-screen w-full bg-[#060B13] text-slate-100 flex flex-col justify-between selection:bg-blue-600 selection:text-white relative overflow-hidden font-sans">
      {/* Subtle Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Floating Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between z-20">
        <button
          onClick={() => navigateTo(backView)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-400" />}
          </button>
        </div>
      </header>

      {/* Main Split Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        {/* Left Column (Brand Aesthetic & Highlights - Desktop Only) */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-8 pr-6">
          {/* Logo & Headline */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Train className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                Rail<span className="text-blue-500">Connect</span>
              </span>
            </div>

            <h1 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight">
              Next-Generation High-Speed Railway & AI Operations
            </h1>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Experience seamless ticket booking, real-time train tracking, and intelligent AI dispatch assistance on India’s modern Western Railway corridor.
            </p>
          </div>

          {/* Security & Feature Pills */}
          <div className="space-y-3 max-w-md">
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#0F172A]/80 border border-slate-800 shadow-md">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Enterprise End-to-End Security</h4>
                <p className="text-[11px] text-slate-400">AES-256 GCM encrypted sessions & TOTP Multi-Factor Authentication</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#0F172A]/80 border border-slate-800 shadow-md">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Zero-Lag Real-Time Dispatch</h4>
                <p className="text-[11px] text-slate-400">STOMP WebSockets with instant headway telemetry updates</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#0F172A]/80 border border-slate-800 shadow-md">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">AI Copilot & Incident RAG</h4>
                <p className="text-[11px] text-slate-400">Contextual route recommendations and intelligent delay recovery</p>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="text-[11px] text-slate-500 flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Operational System Active · Ahmedabad – Mumbai Central Corridor</span>
          </div>
        </div>

        {/* Right Column (Auth Card) */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto flex flex-col justify-center">
          <div className="bg-[#0F172A]/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/40 space-y-6">
            {/* Header / Brand on mobile */}
            <div className="space-y-2 text-center sm:text-left">
              <div className="flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-950/80 border border-blue-800/80 text-[10px] font-mono font-bold text-blue-400 uppercase tracking-wider">
                  <Lock className="w-3 h-3" />
                  <span>{badgeText}</span>
                </span>

                <div className="lg:hidden flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center shadow-md">
                    <Train className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm font-bold text-white">RailConnect</span>
                </div>
              </div>

              {title && <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">{title}</h2>}
              {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
            </div>

            {/* Dynamic Form Content */}
            {children}
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-[11px] text-slate-500 z-10">
        © 2026 RailConnect Corporation. All rights reserved. Secure Railway Simulation & Booking Network.
      </footer>
    </div>
  );
};

export default AuthLayout;
