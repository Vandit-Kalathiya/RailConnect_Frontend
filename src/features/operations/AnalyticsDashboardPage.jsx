import React from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { MetricCard } from '../../components/common/MetricCard.jsx';
import { BarChart3, TrendingUp, Clock, Zap, Award, CheckCircle2, TrendingDown } from 'lucide-react';

export const AnalyticsDashboardPage = () => {
  const { activeTrains } = useSimulation();

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-extrabold text-white">On-Time Performance (OTP) & Energy Analytics</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Operational punctuality indices, delay severity breakdown, and traction energy consumption metrics
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-emerald-950 text-emerald-300 font-bold font-mono text-xs border border-emerald-800">
          ● 91.4% Corridor OTP
        </span>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard
          title="Overall Corridor OTP"
          value="91.4%"
          subtitle="On-time (≤5 min delay)"
          trend="+2.1%"
          trendPositive={true}
          icon={<Award className="w-4 h-4" />}
          accentColor="emerald"
        />
        <MetricCard
          title="Average Fleet Delay"
          value="+4.2 min"
          subtitle="Down 1.8 min vs baseline"
          trend="-1.8m"
          trendPositive={true}
          icon={<Clock className="w-4 h-4" />}
          accentColor="blue"
        />
        <MetricCard
          title="Traction Energy Efficiency"
          value="18.2 kWh"
          subtitle="Per 1000 Gross Tonne-KM"
          trend="-4.5%"
          trendPositive={true}
          icon={<Zap className="w-4 h-4" />}
          accentColor="purple"
        />
        <MetricCard
          title="Regenerative Braking"
          value="24.8%"
          subtitle="Energy returned to OHE grid"
          icon={<TrendingUp className="w-4 h-4" />}
          accentColor="cyan"
        />
      </div>

      {/* Two Column Grid: Punctuality Breakdown + Delay Root Causes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OTP Breakdown by Train Category */}
        <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Punctuality by Train Category</h3>
            <span className="text-xs text-slate-400 font-mono">Target: &gt;90%</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Rajdhani & Tejas Express (P1)</span>
                <span className="text-emerald-400 font-bold">98.2%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[98.2%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Vande Bharat Express (P1)</span>
                <span className="text-emerald-400 font-bold">96.5%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[96.5%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Shatabdi & Superfast (P2)</span>
                <span className="text-blue-400 font-bold">92.0%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[92%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Mail & Express (P3)</span>
                <span className="text-amber-400 font-bold">84.6%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full w-[84.6%]" />
              </div>
            </div>
          </div>
        </div>

        {/* Delay Root Cause Distribution */}
        <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Delay Root Cause Distribution</h3>
            <span className="text-xs text-slate-400 font-mono">14 Disrupted Incidents</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-white font-bold block">Signal & Telecommunication Glitches</span>
                <span className="text-[10px] text-slate-500 font-sans">Automatic block false occupancy & track circuit trips</span>
              </div>
              <span className="text-rose-400 font-bold">42% (6 incidents)</span>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-white font-bold block">Platform Dwell & Boarding Overrun</span>
                <span className="text-[10px] text-slate-500 font-sans">Heavy passenger rush at Surat & Vadodara hubs</span>
              </div>
              <span className="text-amber-400 font-bold">28% (4 incidents)</span>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-white font-bold block">Track Caution Orders & Civil Work</span>
                <span className="text-[10px] text-slate-500 font-sans">Bridge maintenance at Bharuch Narmada river section</span>
              </div>
              <span className="text-blue-400 font-bold">18% (3 incidents)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboardPage;
