
import { useUI } from "../../context/useUI.js";
import { useAuth } from "../../context/useAuth.js";
import {
  LayoutDashboard,
  Train,
  RotateCcw,
  ShieldAlert,
  Bot,
  MapPin,
  Layers,
  Activity,
  ArrowLeft,
  Sparkles,
  Server
} from 'lucide-react';

export const AdminSidebar = () => {
  const { activeAdminTab, setActiveAdminTab, setCurrentView } = useUI();
  const { user } = useAuth();

  const navItems = [
    { id: 'OVERVIEW', label: 'Operations Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'AI_INSIGHTS', label: 'AI Strategic Insights', icon: <Sparkles className="w-4 h-4 text-amber-400" /> },
    { id: 'TRAINS', label: 'Train Fleet & Timetable', icon: <Train className="w-4 h-4" /> },
    { id: 'REFUNDS', label: 'Refund SLA Operations', icon: <RotateCcw className="w-4 h-4" /> },
    { id: 'FRAUD', label: 'Fraud & Risk Intelligence', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'AI_OPS', label: 'AI Prompt Studio & LLMs', icon: <Bot className="w-4 h-4" /> },
    { id: 'ROUTES', label: 'Station Hubs & Network', icon: <MapPin className="w-4 h-4" /> },
    { id: 'INVENTORY', label: 'Coach Inventory Heatmap', icon: <Layers className="w-4 h-4" /> },
    { id: 'OBSERVABILITY', label: 'Microservice Traces & Health', icon: <Activity className="w-4 h-4" /> }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 min-h-screen p-4 flex flex-col justify-between border-r border-slate-800 shrink-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between mb-6 px-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/20">
              <Server className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-white block">RailConnect Ops</span>
              <span className="text-[10px] text-blue-400 font-mono">IRCTC Gateway v2.4</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeAdminTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveAdminTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Back to Customer */}
      <div className="pt-4 border-t border-slate-800 space-y-2">
        <button
          onClick={() => setCurrentView('OPERATIONS')}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-xs font-semibold transition-colors cursor-pointer"
        >
          <Activity className="w-4 h-4" />
          <span>Operations Mission Control</span>
        </button>

        <button
          onClick={() => setCurrentView('HOME')}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit to Customer Platform</span>
        </button>

        <div className="px-2 pt-2 text-[10px] text-slate-500 flex items-center justify-between">
          <span>Logged as: <strong className="text-slate-300">{user?.name}</strong></span>
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
        </div>
      </div>
    </aside>
  );
};
