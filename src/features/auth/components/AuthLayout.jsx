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
  ArrowLeft
} from 'lucide-react';

export const AuthLayout = ({ 
  children, 
  title, 
  subtitle, 
  badgeText = 'Secure Authentication', 
  backView = 'HOME',
  cardMaxWidth = 'max-w-md'
}) => {
  const { navigateTo, theme, toggleTheme } = useUI();

  return (
    <div className="min-h-screen lg:h-screen lg:max-h-screen w-full bg-[#060B13] text-slate-100 flex flex-col justify-between selection:bg-blue-600 selection:text-white relative overflow-x-hidden lg:overflow-hidden font-sans">
      {/* Subtle Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[450px] h-[450px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[450px] h-[450px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Floating Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between z-20 shrink-0">
        <button
          onClick={() => navigateTo(backView)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-400" />}
          </button>
        </div>
      </header>

      {/* Main Split Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-4 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center z-10 min-h-0">
        {/* Left Column (Brand Aesthetic & Highlights - Desktop Only) */}
        <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-center space-y-4 xl:space-y-6 pr-4">
          {/* Logo & Headline */}
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Train className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                Rail<span className="text-blue-500">Connect</span>
              </span>
            </div>

            <h1 className="text-2xl xl:text-3xl font-extrabold text-white leading-tight">
              Next-Gen High-Speed Rail & AI Operations
            </h1>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Experience seamless ticket booking, real-time train tracking, and intelligent AI dispatch assistance on India’s modern railway corridor.
            </p>
          </div>

          {/* Security & Feature Pills */}
          <div className="space-y-2.5 max-w-md">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#0F172A]/80 border border-slate-800 shadow-md">
              <div className="p-1.5 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white">Enterprise End-to-End Security</h4>
                <p className="text-[10px] text-slate-400 truncate">AES-256 GCM encrypted sessions & Multi-Factor Auth</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#0F172A]/80 border border-slate-800 shadow-md">
              <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white">Zero-Lag Real-Time Dispatch</h4>
                <p className="text-[10px] text-slate-400 truncate">Instant headway telemetry and live GPS tracking</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#0F172A]/80 border border-slate-800 shadow-md">
              <div className="p-1.5 rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white">AI Copilot & Smart Assistant</h4>
                <p className="text-[10px] text-slate-400 truncate">Instant route planning, PNR prediction & booking assistance</p>
              </div>
            </div>
          </div>

          {/* Operational corridor status */}
          <div className="text-[10px] text-slate-500 flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span>Operational System Active · Western Railway Corridor</span>
          </div>
        </div>

        {/* Right Column (Auth Card) */}
        <div className={`lg:col-span-7 xl:col-span-7 w-full ${cardMaxWidth} mx-auto flex flex-col justify-center`}>
          <div className="bg-[#0F172A]/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-5 sm:p-6 xl:p-7 shadow-2xl shadow-black/40 space-y-4">
            {/* Header / Brand on mobile */}
            <div className="space-y-1 text-center sm:text-left">
              <div className="flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-blue-950/80 border border-blue-800/80 text-[10px] font-mono font-bold text-blue-400 uppercase tracking-wider">
                  <Lock className="w-3 h-3" />
                  <span>{badgeText}</span>
                </span>

                <div className="lg:hidden flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center shadow-md">
                    <Train className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-xs font-bold text-white">RailConnect</span>
                </div>
              </div>

              {title && <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">{title}</h2>}
              {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
            </div>

            {/* Dynamic Form Content */}
            {children}
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-center text-[10px] text-slate-500 z-10 shrink-0">
        © 2026 RailConnect Corporation. All rights reserved. Secure High-Speed Railway Platform.
      </footer>
    </div>
  );
};

export default AuthLayout;
