import React, { useState, useRef, useEffect } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { 
  Play, 
  Pause, 
  Square, 
  Gauge, 
  Wifi, 
  WifiOff, 
  Activity, 
  Bell, 
  ChevronDown, 
  Sun, 
  Moon, 
  ShieldAlert, 
  Shield,
  ArrowLeft,
  Server,
  Radio,
  Clock
} from 'lucide-react';
import { getRoleDisplayName } from '../../utils/rbac.js';

export const OpsTopBar = () => {
  const { 
    activeSimulation, 
    simulationsList, 
    clockTime, 
    speedFactor, 
    simStatus, 
    wsConnected, 
    systemHealth, 
    operationalAlerts,
    startSimulation, 
    pauseSimulation, 
    resumeSimulation, 
    stopSimulation, 
    setSpeed, 
    switchSimulation,
    aiSafeMode
  } = useSimulation();

  const { theme, toggleTheme, setCurrentView } = useUI();
  const { user } = useAuth();

  const [isSimDropdownOpen, setIsSimDropdownOpen] = useState(false);
  const [isSpeedDropdownOpen, setIsSpeedDropdownOpen] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);

  const simDropdownRef = useRef(null);
  const speedDropdownRef = useRef(null);
  const alertDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (simDropdownRef.current && !simDropdownRef.current.contains(e.target)) {
        setIsSimDropdownOpen(false);
      }
      if (speedDropdownRef.current && !speedDropdownRef.current.contains(e.target)) {
        setIsSpeedDropdownOpen(false);
      }
      if (alertDropdownRef.current && !alertDropdownRef.current.contains(e.target)) {
        setIsAlertsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const speeds = [0.5, 1.0, 2.0, 5.0, 10.0, 30.0, 60.0];

  const formatClock = (date) => {
    if (!date) return '--:--:--';
    return date.toLocaleTimeString('en-GB', { hour12: false });
  };

  const formatDate = (date) => {
    if (!date) return '';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1120] text-slate-100 border-b border-slate-800/80 shadow-md">
      <div className="px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Left: Simulation Name & Status Badge */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600/90 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
            </div>
            <div className="hidden sm:block">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block leading-none">
                Mission Control
              </span>
              <span className="font-extrabold text-sm tracking-tight text-white leading-none">
                RailConnect <span className="text-blue-400 font-mono text-xs">OPS-CORE</span>
              </span>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-800 hidden md:block" />

          {/* Simulation Switcher Dropdown */}
          <div className="relative min-w-0" ref={simDropdownRef}>
            <button
              onClick={() => setIsSimDropdownOpen(!isSimDropdownOpen)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-xs font-semibold text-slate-200 transition-colors cursor-pointer max-w-[260px] sm:max-w-xs md:max-w-md truncate"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  simStatus === 'RUNNING'
                    ? 'bg-emerald-400 animate-pulse'
                    : simStatus === 'PAUSED'
                    ? 'bg-amber-400'
                    : 'bg-slate-400'
                }`}
              />
              <span className="truncate">{activeSimulation.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {isSimDropdownOpen && (
              <div className="absolute left-0 mt-1.5 w-80 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-50 animate-fade-in">
                <div className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Available Simulations
                </div>
                <div className="space-y-1 mt-1">
                  {simulationsList.map((sim) => (
                    <button
                      key={sim.id}
                      onClick={() => {
                        switchSimulation(sim.id);
                        setIsSimDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                        sim.id === activeSimulation.id
                          ? 'bg-blue-600 text-white font-bold'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate pr-2">{sim.name}</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                          sim.status === 'RUNNING'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {sim.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Live Simulation Controls & Clock */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {/* Simulation Clock */}
          <div className="flex items-center gap-2 bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800 shadow-inner">
            <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <div className="text-right">
              <span className="font-mono text-sm sm:text-base font-bold text-white tracking-wider block leading-none">
                {formatClock(clockTime)}
              </span>
              <span className="text-[9px] font-mono text-slate-400 block leading-none mt-0.5">
                {formatDate(clockTime)}
              </span>
            </div>
          </div>

          {/* Master Simulation Playback Buttons */}
          <div className="flex items-center bg-slate-900/80 p-0.5 rounded-lg border border-slate-700/60">
            {simStatus === 'RUNNING' ? (
              <button
                onClick={pauseSimulation}
                className="p-1.5 hover:bg-slate-800 text-amber-400 hover:text-amber-300 rounded transition-colors cursor-pointer"
                title="Pause Simulation"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={simStatus === 'PAUSED' ? resumeSimulation : () => startSimulation()}
                className="p-1.5 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 rounded transition-colors cursor-pointer"
                title="Run Simulation"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
              </button>
            )}

            <button
              onClick={stopSimulation}
              className="p-1.5 hover:bg-slate-800 text-rose-400 hover:text-rose-300 rounded transition-colors cursor-pointer"
              title="Stop Simulation"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>

          {/* Speed Selector Dropdown */}
          <div className="relative" ref={speedDropdownRef}>
            <button
              onClick={() => setIsSpeedDropdownOpen(!isSpeedDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-xs font-mono font-bold text-blue-400 transition-colors cursor-pointer"
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>{speedFactor}×</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isSpeedDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-32 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 z-50 animate-fade-in">
                <div className="px-2 py-1 text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                  Speed Factor
                </div>
                {speeds.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setSpeed(s);
                      setIsSpeedDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                      speedFactor === s
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>{s}×</span>
                    {speedFactor === s && <span className="text-[10px]">●</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: WebSocket, Health, AI Safe Mode, Notifications & Exit */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* AI Safe Mode Status Pill */}
          {aiSafeMode && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-600/80 text-amber-300 text-[11px] font-bold animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>AI PAUSED</span>
            </div>
          )}

          {/* WebSocket Status */}
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono font-bold border ${
              wsConnected
                ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-400'
                : 'bg-rose-950/60 border-rose-800/80 text-rose-400'
            }`}
            title={wsConnected ? 'WebSocket live stream connected' : 'WebSocket offline / polling local state'}
          >
            {wsConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span className="hidden xl:inline">{wsConnected ? 'LIVE WS' : 'OFFLINE'}</span>
          </div>

          {/* Health Indicator */}
          <div className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-900/80 border border-slate-700/60 text-[10px] font-mono text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-slate-400">Lag:</span>
            <span className="font-bold text-white">{systemHealth.simulationLagMs || 14}ms</span>
          </div>

          {/* Operational Alerts Menu */}
          <div className="relative" ref={alertDropdownRef}>
            <button
              onClick={() => setIsAlertsOpen(!isAlertsOpen)}
              className="relative p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Operational Alerts"
            >
              <Bell className="w-4 h-4" />
              {operationalAlerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[9px] font-bold flex items-center justify-center">
                  {operationalAlerts.length}
                </span>
              )}
            </button>

            {isAlertsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-3 z-50 animate-fade-in text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 font-bold">
                  <span>Operational Alerts ({operationalAlerts.length})</span>
                  <span className="text-[10px] text-blue-400 font-mono">Real-Time</span>
                </div>
                <div className="space-y-2 mt-2 max-h-64 overflow-y-auto">
                  {operationalAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-400 text-[11px]">{alert.title}</span>
                        <span className="text-[9px] text-slate-500 font-mono">
                          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">{alert.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Active Operator Role Clearance Badge */}
          {user && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-950/80 border border-blue-800/60 text-[11px] font-semibold text-blue-200">
              <Shield className="w-3 h-3 text-blue-400" />
              <span>{getRoleDisplayName(user.role)}</span>
            </div>
          )}

          {/* Switch to Consumer View */}
          <button
            onClick={() => setCurrentView('HOME')}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer border border-slate-700/60"
            title="Return to Passenger / Booking Portal"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Passenger Portal</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default OpsTopBar;
