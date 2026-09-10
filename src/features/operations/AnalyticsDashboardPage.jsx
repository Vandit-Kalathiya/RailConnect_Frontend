import React, { useState, useEffect } from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { MetricCard } from '../../components/common/MetricCard.jsx';
import { BarChart3, TrendingUp, Clock, Zap, Award, CheckCircle2, TrendingDown } from 'lucide-react';

export const AnalyticsDashboardPage = () => {
  const { activeTrains, fetchOTPMetrics, fetchEnergyMetrics } = useSimulation();

  const [otpData, setOtpData] = useState(null);
  const [energyData, setEnergyData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadMetrics = async () => {
      if (fetchOTPMetrics) {
        const otp = await fetchOTPMetrics();
        if (isMounted && otp) setOtpData(otp);
      }
      if (fetchEnergyMetrics) {
        const energy = await fetchEnergyMetrics();
        if (isMounted && energy) setEnergyData(energy);
      }
    };
    loadMetrics();
    return () => { isMounted = false; };
  }, [fetchOTPMetrics, fetchEnergyMetrics]);

  // Derived metrics from live state or backend response
  const otpPercent = otpData?.otpPercentage !== undefined ? `${otpData.otpPercentage.toFixed(1)}%` : '--%';
  const avgDelay = otpData?.averageDelayMinutes !== undefined ? `+${otpData.averageDelayMinutes.toFixed(1)} min` : '-- min';
  const energyEff = energyData?.efficiencyKwhPerGtk !== undefined ? `${energyData.efficiencyKwhPerGtk.toFixed(1)} kWh` : '-- kWh';
  const regenPercent = energyData?.regenPercentage !== undefined ? `${energyData.regenPercentage.toFixed(1)}%` : '--%';

  const punctualityCategories = otpData?.categories || [];
  const delayRootCauses = otpData?.delayCauses || [];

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
          ● {otpPercent} Corridor OTP
        </span>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard
          title="Overall Corridor OTP"
          value={otpPercent}
          subtitle="On-time (≤5 min delay)"
          icon={<Award className="w-4 h-4" />}
          accentColor="emerald"
        />
        <MetricCard
          title="Average Fleet Delay"
          value={avgDelay}
          subtitle="Real-time delay average"
          icon={<Clock className="w-4 h-4" />}
          accentColor="blue"
        />
        <MetricCard
          title="Traction Energy Efficiency"
          value={energyEff}
          subtitle="Per 1000 Gross Tonne-KM"
          icon={<Zap className="w-4 h-4" />}
          accentColor="purple"
        />
        <MetricCard
          title="Regenerative Braking"
          value={regenPercent}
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

          {punctualityCategories.length === 0 ? (
            <p className="text-xs text-slate-500 font-mono py-8 text-center">
              No train punctuality category records available yet for this scenario.
            </p>
          ) : (
            <div className="space-y-3 font-mono text-xs">
              {punctualityCategories.map((cat, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>{cat.categoryName}</span>
                    <span className="text-emerald-400 font-bold">{cat.punctualityPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full" style={{ width: `${cat.punctualityPercent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delay Root Cause Distribution */}
        <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Delay Root Cause Distribution</h3>
            <span className="text-xs text-slate-400 font-mono">{delayRootCauses.length} Incidents</span>
          </div>

          {delayRootCauses.length === 0 ? (
            <p className="text-xs text-slate-500 font-mono py-8 text-center">
              No delay root causes or disrupted incidents recorded in database.
            </p>
          ) : (
            <div className="space-y-3 font-mono text-xs">
              {delayRootCauses.map((cause, idx) => (
                <div key={idx} className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-white font-bold block">{cause.title}</span>
                    <span className="text-[10px] text-slate-500 font-sans">{cause.description}</span>
                  </div>
                  <span className="text-rose-400 font-bold">{cause.percentage}% ({cause.count} incidents)</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboardPage;
