
import { useSimulation } from "../../context/useSimulation.js";
import { MetricCard } from '../../components/common/MetricCard.jsx';
import { Activity, Radio, Database, Layers } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, Presence } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const TelemetryPage = () => {
  const { systemHealth, activeSimulation, speedFactor } = useSimulation();

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Distributed Traces & Telemetry Pipeline</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Real-time InfluxDB telemetry, Kafka event stream lag, discrete simulation tick nanos, and memory usage
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-emerald-950 text-emerald-300 font-bold font-mono text-xs border border-emerald-800">
          ● Telemetry Live
        </span>
      </div>

      {/* Metrics */}
      <Stagger stagger={0.03} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StaggerItem>
        <MetricCard
          title="Simulation Lag"
          value={systemHealth.simulationLagMs ? `${systemHealth.simulationLagMs} ms` : '-- ms'}
          subtitle="Real vs Sim offset"
          icon={<Radio className="w-4 h-4" />}
          accentColor="emerald"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Tick Duration"
          value={systemHealth.tickDurationNanos ? `${(systemHealth.tickDurationNanos / 1000).toFixed(0)} µs` : '-- µs'}
          subtitle="Discrete step computation"
          icon={<Activity className="w-4 h-4" />}
          accentColor="blue"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Kafka Stream State"
          value={activeSimulation?.status === 'RUNNING' ? 'STREAMING' : 'IDLE'}
          subtitle="Simulation topic state"
          icon={<Layers className="w-4 h-4" />}
          accentColor="purple"
        />
        </StaggerItem>
        <StaggerItem>
        <MetricCard
          title="Telemetry Buffer"
          value={activeSimulation?.status === 'RUNNING' ? 'LIVE' : 'STANDBY'}
          subtitle="Time-series telemetry buffer"
          icon={<Database className="w-4 h-4" />}
          accentColor="cyan"
        />
        </StaggerItem>
      </Stagger>

      {/* Trace Log Terminal */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <h3 className="text-sm font-bold text-[var(--foreground)]">Kafka Event & Telemetry Stream</h3>
          <span className="text-xs font-mono text-[var(--muted-foreground)]">
            Topic: {activeSimulation?.id ? `simulation.live.${activeSimulation.id}` : 'simulation.live'}
          </span>
        </div>

        <div className="bg-[var(--surface-sunken)] p-4 rounded-xl border border-[var(--border)] font-mono text-xs text-[var(--muted-foreground)] space-y-2 max-h-64 overflow-y-auto">
          <Presence>
          {activeSimulation?.status === 'RUNNING' ? (
            <p className="text-emerald-400">
              [TICK] {new Date().toISOString()} ClockTickEvent: Speed {speedFactor}x | activeTrains={systemHealth.activeTrainsCount || 0} | lag={systemHealth.simulationLagMs || 0}ms
            </p>
          ) : (
            <EmptyState
              icon={<Radio className="w-8 h-8" />}
              title="No telemetry streaming"
              description="No telemetry events streaming on topic. Start a simulation scenario to stream live Kafka telemetry."
            />
          )}
          </Presence>
        </div>
      </div>
    </PageTransition>
  );
};

export default TelemetryPage;
