import { useState } from "react";
import { LayoutDashboard, Train, MapPin, Layers, Activity, Radio, ShieldAlert, Sparkles, RotateCcw, BarChart3, PlaySquare, Sliders, History, Cpu, AlertTriangle, CalendarClock, FileText, Server, ChevronDown, ChevronRight, TrendingDown } from "lucide-react";

export const OpsSidebar = ({ activeTab, onSelectTab }) => {
  const [query, setQuery] = useState('');
  const [collapsedSections, setCollapsedSections] = useState({
    OPERATIONS: false,
    DISPATCH: false,
    SIMULATION: false,
    GENERATION: false,
    AI_OPERATIONS: false,
    ANALYTICS: false,
    SYSTEM: false
  });

  const toggleSection = (key) => {
    setCollapsedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const navGroups = [
    {
      key: 'OPERATIONS',
      title: 'Operations',
      items: [
        { id: 'OVERVIEW', label: 'Operations Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'LIVE_OPS', label: 'Live Operations & Track', icon: <Radio className="w-4 h-4 text-emerald-400" /> },
        { id: 'TRAINS', label: 'Train monitoring', icon: <Train className="w-4 h-4" /> },
        { id: 'TRAIN_DETAIL', label: 'Train State & Delay Tree', icon: <FileText className="w-4 h-4" /> },
        { id: 'TRAIN_TIMELINE', label: 'Train Timeline & Halts', icon: <CalendarClock className="w-4 h-4" /> },
        { id: 'STATIONS', label: 'Stations & Display Boards', icon: <MapPin className="w-4 h-4" /> },
        { id: 'TRACKS', label: 'Track Occupancy Grid', icon: <Layers className="w-4 h-4" /> }
      ]
    },
    {
      key: 'DISPATCH',
      title: 'Dispatch & Safety',
      items: [
        { id: 'DISPATCH_CENTER', label: 'Dispatch Command Center', icon: <Sliders className="w-4 h-4 text-blue-400" /> },
        { id: 'CONFLICTS', label: 'Active Conflicts & Graph', icon: <AlertTriangle className="w-4 h-4 text-amber-400" /> },
        { id: 'DELAYS', label: 'Delay management', icon: <TrendingDown className="w-4 h-4 text-rose-400" /> }
      ]
    },
    {
      key: 'SIMULATION',
      title: 'Simulation Core',
      items: [
        { id: 'SIM_CONTROL', label: 'Simulation Controls', icon: <PlaySquare className="w-4 h-4 text-purple-400" /> },
        { id: 'SNAPSHOTS', label: 'State Snapshots', icon: <History className="w-4 h-4" /> },
        { id: 'REPLAY', label: 'Replay Studio', icon: <RotateCcw className="w-4 h-4" /> },
        { id: 'EVENT_EXPLORER', label: 'Event Stream Explorer', icon: <Activity className="w-4 h-4" /> }
      ]
    },
    {
      key: 'GENERATION',
      title: 'Generation & Timetable',
      items: [
        { id: 'GENERATION_DASHBOARD', label: 'Generation Dashboard', icon: <Cpu className="w-4 h-4 text-cyan-400" /> },
        { id: 'GENERATION_PREVIEW', label: 'Timetable Dry-Run Preview', icon: <Layers className="w-4 h-4" /> },
        { id: 'GENERATION_HISTORY', label: 'Generation Run History', icon: <History className="w-4 h-4" /> }
      ]
    },
    {
      key: 'AI_OPERATIONS',
      title: 'AI assistance',
      items: [
        { id: 'AI_OPS', label: 'AI Operations Center', icon: <Sparkles className="w-4 h-4 text-sky-400" /> },
        { id: 'AI_DECISIONS', label: 'Related incidents', icon: <FileText className="w-4 h-4" /> },
        { id: 'AI_SAFETY', label: 'AI Safe Mode & Autonomy', icon: <ShieldAlert className="w-4 h-4 text-amber-400" /> }
      ]
    },
    {
      key: 'ANALYTICS',
      title: 'Performance',
      items: [
        { id: 'ANALYTICS_OTP', label: 'Punctuality & delays', icon: <BarChart3 className="w-4 h-4 text-emerald-400" /> },
        { id: 'TELEMETRY', label: 'System telemetry', icon: <Activity className="w-4 h-4" /> }
      ]
    },
    {
      key: 'SYSTEM',
      title: 'System & Platform',
      items: [
        { id: 'SYSTEM_HEALTH', label: 'Microservices Health', icon: <Server className="w-4 h-4" /> },
        { id: 'AUDIT_LOGS', label: 'Audit & Decision Logs', icon: <FileText className="w-4 h-4" /> }
      ]
    }
  ];

  return (
    <aside className="w-full lg:w-64 bg-[#0B1120] text-slate-200 lg:min-h-[calc(100vh-53px)] border-r border-slate-800/80 p-3 flex flex-col justify-between shrink-0 overflow-y-auto">
      <div className="space-y-4"><label className="block px-2 text-xs text-slate-400">Find a workspace<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search operations…" className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" /></label>
        {navGroups.map((group) => {
          const items = group.items.filter(item => item.label.toLowerCase().includes(query.toLowerCase()));
          if (!items.length) return null;
          const isCollapsed = !query && collapsedSections[group.key];
          return (
            <div key={group.key} className="space-y-1">
              <button
                aria-expanded={!isCollapsed} onClick={() => toggleSection(group.key)}
                className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider hover:text-slate-200 transition-colors cursor-pointer"
              >
                <span>{group.title}</span>
                {isCollapsed ? (
                  <ChevronRight className="w-3 h-3 text-slate-500" />
                ) : (
                  <ChevronDown className="w-3 h-3 text-slate-500" />
                )}
              </button>

              {!isCollapsed && (
                <div className="space-y-0.5 pl-1">
                  {items.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id} aria-current={isActive ? 'page' : undefined}
                        onClick={() => onSelectTab(item.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-xs font-medium transition-all text-left cursor-pointer ${
                          isActive
                            ? 'bg-blue-600/90 text-white font-bold shadow-sm shadow-blue-600/30'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                        }`}
                      >
                        {item.icon}
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-4 mt-6 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono flex items-center justify-between px-2">
        <span>RailConnect Operations</span>
        <span className="flex items-center gap-1 text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 " />
          WORKSPACE
        </span>
      </div>
    </aside>
  );
};

export default OpsSidebar;
