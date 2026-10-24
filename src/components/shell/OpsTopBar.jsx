import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSimulation } from '../../context/useSimulation.js';
import { useAuth } from '../../context/useAuth.js';
import {
  Play,
  Pause,
  Square,
  Gauge,
  Wifi,
  WifiOff,
  Bell,
  ChevronDown,
  ShieldAlert,
  Shield,
  ArrowLeft,
  Radio,
  Clock
} from 'lucide-react';
import { getRoleDisplayName } from '../../utils/rbac.js';
import { ThemeToggle } from '../ui/ThemeToggle.jsx';

export const OpsTopBar = () => {
  const navigate = useNavigate();
  const {
    activeSimulation,
    simulationsList,
    clockTime,
    speedFactor,
    simStatus,
    wsConnected,
    systemHealth,
    operationalAlerts = [],
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    stopSimulation,
    setSpeed,
    switchSimulation,
    aiSafeMode
  } = useSimulation();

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
    <header className="sticky top-0 z-40 w-full bg-[var(--card)] text-[var(--foreground)] border-b border-[var(--border)] shadow-lg select-none">
      <div className="px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-4 max-w-[1920px] mx-auto">
        {/* Left Section: Branding & Simulation Selector */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-teal-800 flex items-center justify-center text-white shadow-md shadow-teal-500/20 ring-1 ring-white/10">
              <Radio className="w-4 h-4 animate-pulse text-teal-300" />
            </div>
            <div className="hidden xl:block">
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-teal-400 block leading-none">
                Mission Control
              </span>
              <span className="font-black text-sm tracking-tight text-white leading-none flex items-center gap-1 mt-0.5">
                RailConnect{' '}
                <span className="text-[10px] px-1 py-0.2 rounded bg-teal-950 text-teal-300 border border-teal-800/80 font-mono font-bold">
                  OPS-CORE
                </span>
              </span>
            </div>
          </div>

          <div className="h-5 w-px bg-[var(--border)] hidden xl:block" />

          {/* Simulation Switcher Dropdown */}
          <div className="relative min-w-0" ref={simDropdownRef}>
            <button
              onClick={() => setIsSimDropdownOpen(!isSimDropdownOpen)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--surface-sunken)] hover:bg-[var(--secondary)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--foreground)] transition-all cursor-pointer max-w-[180px] xs:max-w-[220px] sm:max-w-[280px] md:max-w-[340px]"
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
              <span className="truncate text-left text-xs text-[var(--foreground)]">
                {activeSimulation?.name || 'Simulation Corridor'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0 transition-transform ${
                  isSimDropdownOpen ? 'rotate-180 text-teal-400' : ''
                }`}
              />
            </button>

            {isSimDropdownOpen && (
              <div className="absolute left-0 mt-1.5 w-80 rounded-xl bg-[var(--card)] border border-[var(--border-strong)] shadow-2xl p-2 z-50 animate-in fade-in-0 zoom-in-95">
                <div className="px-2 py-1 text-[10px] uppercase font-bold text-[var(--muted-foreground)] tracking-wider">
                  Available Corridors & Simulations
                </div>
                <div className="space-y-1 mt-1 max-h-64 overflow-y-auto">
                  {simulationsList.map((sim) => (
                    <button
                      key={sim.id}
                      onClick={() => {
                        switchSimulation(sim.id);
                        setIsSimDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                        sim.id === activeSimulation?.id
                          ? 'bg-teal-700 text-white font-bold'
                          : 'text-[var(--muted-foreground)] hover:bg-[var(--secondary)]'
                      }`}
                    >
                      <span className="truncate pr-2">{sim.name}</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase shrink-0 ${
                          sim.status === 'RUNNING'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'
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

        {/* Center Section: Unified Cockpit Control Hub */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 bg-[var(--surface-sunken)] border border-[var(--border)] px-2.5 sm:px-3 py-1 rounded-xl shadow-inner">
            {/* Simulation Monospace Clock */}
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <div className="flex flex-col text-left">
                <span className="font-mono text-xs sm:text-sm font-bold text-[var(--foreground)] tracking-wider leading-none tabular-nums">
                  {formatClock(clockTime)}
                </span>
                <span className="text-[8px] sm:text-[9px] font-mono text-[var(--muted-foreground)] leading-none mt-0.5">
                  {formatDate(clockTime)}
                </span>
              </div>
            </div>

            <div className="h-4 w-px bg-[var(--border)]" />

            {/* Master Simulation Playback Buttons */}
            <div className="flex items-center gap-1">
              {simStatus === 'RUNNING' ? (
                <button
                  type="button"
                  onClick={pauseSimulation}
                  className="p-1 sm:p-1.5 hover:bg-amber-950/60 text-amber-400 hover:text-amber-300 rounded-lg transition-colors cursor-pointer border border-amber-500/30"
                  title="Pause Simulation Clock"
                >
                  <Pause className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={simStatus === 'PAUSED' ? resumeSimulation : () => startSimulation()}
                  className="p-1 sm:p-1.5 hover:bg-emerald-950/60 text-emerald-400 hover:text-emerald-300 rounded-lg transition-colors cursor-pointer border border-emerald-500/30"
                  title="Run / Resume Simulation"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>
              )}

              <button
                type="button"
                onClick={stopSimulation}
                className="p-1 sm:p-1.5 hover:bg-rose-950/60 text-rose-400 hover:text-rose-300 rounded-lg transition-colors cursor-pointer border border-rose-500/30"
                title="Stop Simulation"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            </div>

            <div className="h-4 w-px bg-[var(--border)]" />

            {/* Speed Selector Dropdown */}
            <div className="relative" ref={speedDropdownRef}>
              <button
                type="button"
                onClick={() => setIsSpeedDropdownOpen(!isSpeedDropdownOpen)}
                className="flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded-lg bg-[var(--surface-sunken)] hover:bg-[var(--secondary)] border border-[var(--border-strong)] text-xs font-mono font-bold text-teal-400 transition-colors cursor-pointer"
                title="Simulation Speed Multiplier"
              >
                <Gauge className="w-3.5 h-3.5 text-teal-400" />
                <span>{speedFactor}×</span>
                <ChevronDown className="w-3 h-3 text-[var(--muted-foreground)]" />
              </button>

              {isSpeedDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-32 rounded-xl bg-[var(--card)] border border-[var(--border-strong)] shadow-2xl p-1.5 z-50 animate-in fade-in-0 zoom-in-95">
                  <div className="px-2 py-1 text-[9px] uppercase font-bold text-[var(--muted-foreground)] tracking-wider">
                    Speed Multiplier
                  </div>
                  {speeds.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setSpeed(s);
                        setIsSpeedDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                        speedFactor === s ? 'bg-teal-700 text-white' : 'text-[var(--muted-foreground)] hover:bg-[var(--secondary)]'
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
        </div>

        {/* Right Section: Telemetry, AI Safe Mode, Alerts & Role Exit */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {aiSafeMode && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-600/80 text-amber-300 text-[11px] font-bold animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>AI SAFE MODE</span>
            </div>
          )}

          {/* WebSocket Live Status */}
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono font-bold border transition-colors ${
              wsConnected
                ? 'bg-emerald-950/50 border-emerald-800/80 text-emerald-400'
                : 'bg-rose-950/50 border-rose-800/80 text-rose-400'
            }`}
            title={wsConnected ? 'WebSocket live stream connected' : 'WebSocket offline / local polling'}
          >
            {wsConnected ? <Wifi className="w-3 h-3 text-emerald-400" /> : <WifiOff className="w-3 h-3 text-rose-400" />}
            <span className="hidden xl:inline">{wsConnected ? 'LIVE WS' : 'OFFLINE'}</span>
          </div>

          {/* Microservice Latency Indicator */}
          <div className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--surface-sunken)] border border-[var(--border-strong)] text-[10px] font-mono text-[var(--muted-foreground)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[var(--muted-foreground)]">Lag:</span>
            <span className="font-bold text-[var(--foreground)]">{systemHealth?.simulationLagMs || 14}ms</span>
          </div>

          {/* Operational Alerts Menu */}
          <div className="relative" ref={alertDropdownRef}>
            <button
              type="button"
              onClick={() => setIsAlertsOpen(!isAlertsOpen)}
              className="relative p-1.5 rounded-lg bg-[var(--surface-sunken)] hover:bg-[var(--secondary)] border border-[var(--border-strong)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
              title="Operational Alerts"
            >
              <Bell className="w-4 h-4" />
              {operationalAlerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-[var(--foreground)] text-[9px] font-black flex items-center justify-center shadow-xs">
                  {operationalAlerts.length}
                </span>
              )}
            </button>

            {isAlertsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[var(--card)] border border-[var(--border-strong)] shadow-2xl p-3 z-50 animate-in fade-in-0 zoom-in-95 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border)] font-bold">
                  <span>Operational Alerts ({operationalAlerts.length})</span>
                  <span className="text-[10px] text-teal-400 font-mono">Real-Time</span>
                </div>
                <div className="space-y-2 mt-2 max-h-64 overflow-y-auto">
                  {operationalAlerts.length === 0 ? (
                    <div className="text-center py-4 text-[var(--muted-foreground)] text-xs">
                      No active operational alerts
                    </div>
                  ) : (
                    operationalAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="p-2 rounded-lg bg-[var(--surface-sunken)] border border-[var(--border)] space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-400 text-[11px]">{alert.title}</span>
                          <span className="text-[9px] text-[var(--muted-foreground)] font-mono">
                            {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--muted-foreground)]">{alert.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Active Operator Role Clearance Badge */}
          {user && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-950/80 border border-teal-800/60 text-[11px] font-semibold text-teal-200 shrink-0">
              <Shield className="w-3 h-3 text-teal-400 shrink-0" />
              <span className="truncate max-w-[100px]">{getRoleDisplayName(user.role)}</span>
            </div>
          )}

          {/* Theme switcher — the ops console previously had no way to change theme. */}
          <ThemeToggle />

          {/* Return to Passenger Portal */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--secondary-foreground)] hover:text-[var(--foreground)] text-xs font-semibold transition-all cursor-pointer border border-[var(--border-strong)] shadow-xs shrink-0"
            title="Return to Passenger / Booking Portal"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
            <span className="hidden sm:inline">Passenger Portal</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default OpsTopBar;
