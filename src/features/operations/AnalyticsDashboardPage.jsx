import { useState, useEffect } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { MetricCard } from '../../components/common/MetricCard.jsx';
import { BarChart3, TrendingUp, Clock, Zap, Award } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, AnimatedNumber } from '../../components/ui/Motion.jsx';
import { EmptyState, SkeletonStat } from '../../components/ui/SkeletonLoader.jsx';

export const AnalyticsDashboardPage = () => {
  const { fetchOTPMetrics, fetchEnergyMetrics } = useSimulation();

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

  const isLoadingMetrics = otpData === null && energyData === null;

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">On-Time Performance (OTP) & Energy Analytics</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Operational punctuality indices, delay severity breakdown, and traction energy consumption metrics
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-emerald-950 text-emerald-300 font-bold font-mono text-xs border border-emerald-800">
          ● {otpPercent} Corridor OTP
        </span>
      </div>

      {/* KPI Cards Grid */}
      {isLoadingMetrics ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonStat key={i} />
          ))}
        </div>
      ) : (
      <Stagger stagger={0.03} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StaggerItem>
        <MetricCard
          title="Overall Corridor OTP"
          value={otpPercent}
          subtitle="On-time (≤5 min delay)"
          icon={<Award className="w-4 h-4" />}
          accentColor="emerald"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Average Fleet Delay"
          value={avgDelay}
          subtitle="Real-time delay average"
          icon={<Clock className="w-4 h-4" />}
          accentColor="blue"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Traction Energy Efficiency"
          value={energyEff}
          subtitle="Per 1000 Gross Tonne-KM"
          icon={<Zap className="w-4 h-4" />}
          accentColor="purple"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Regenerative Braking"
          value={regenPercent}
          subtitle="Energy returned to OHE grid"
          icon={<TrendingUp className="w-4 h-4" />}
          accentColor="cyan"
        />
        </StaggerItem>
      </Stagger>
      )}

      {/* Two Column Grid: Punctuality Breakdown + Delay Root Causes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OTP Breakdown by Train Category */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-sm font-bold text-[var(--foreground)]">Punctuality by Train Category</h3>
            <span className="text-xs text-[var(--muted-foreground)] font-mono">Target: &gt;90%</span>
          </div>

          {punctualityCategories.length === 0 ? (
            <EmptyState
              icon={<Award className="w-8 h-8" />}
              title="No punctuality records"
              description="No train punctuality category records available yet for this scenario."
            />
          ) : (
            <Stagger stagger={0.03} className="space-y-3 font-mono text-xs">
              {punctualityCategories.map((cat, idx) => (
                <StaggerItem key={idx}>
                  <div className="flex justify-between text-[var(--muted-foreground)] mb-1">
                    <span>{cat.categoryName}</span>
                    <span className="text-emerald-400 font-bold"><AnimatedNumber value={cat.punctualityPercent} decimals={1} suffix="%" /></span>
                  </div>
                  <div className="w-full bg-[var(--secondary)] h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full" style={{ width: `${cat.punctualityPercent}%` }} />
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>

        {/* Delay Root Cause Distribution */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-sm font-bold text-[var(--foreground)]">Delay Root Cause Distribution</h3>
            <span className="text-xs text-[var(--muted-foreground)] font-mono">{delayRootCauses.length} Incidents</span>
          </div>

          {delayRootCauses.length === 0 ? (
            <EmptyState
              icon={<TrendingUp className="w-8 h-8" />}
              title="No delay incidents"
              description="No delay root causes or disrupted incidents recorded in database."
            />
          ) : (
            <Stagger stagger={0.03} className="space-y-3 font-mono text-xs">
              {delayRootCauses.map((cause, idx) => (
                <StaggerItem key={idx} className="p-3 bg-[var(--surface-sunken)] rounded-xl border border-[var(--border)] flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[var(--foreground)] font-bold block">{cause.title}</span>
                    <span className="text-[10px] text-[var(--muted-foreground)] font-sans">{cause.description}</span>
                  </div>
                  <span className="text-rose-400 font-bold"><AnimatedNumber value={cause.percentage} suffix="%" /> ({cause.count} incidents)</span>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

export default AnalyticsDashboardPage;
