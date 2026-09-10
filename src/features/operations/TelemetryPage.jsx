import React from 'react';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { MetricCard } from '../../components/common/MetricCard.jsx';
import { Activity, Radio, Server, Database, Layers } from 'lucide-react';

export const TelemetryPage = () => {
  const { systemHealth, activeSimulation, speedFactor } = useSimulation();

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-extrabold text-white">Distributed Traces & Telemetry Pipeline</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time InfluxDB telemetry, Kafka event stream lag, discrete simulation tick nanos, and memory usage
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-emerald-950 text-emerald-300 font-bold font-mono text-xs border border-emerald-800">
          ● Telemetry Live
        </span>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard
          title="Simulation Lag"
          value={systemHealth.simulationLagMs ? `${systemHealth.simulationLagMs} ms` : '-- ms'}
          subtitle="Real vs Sim offset"
          icon={<Radio className="w-4 h-4" />}
          accentColor="emerald"
        />
        <MetricCard
          title="Tick Duration"
          value={systemHealth.tickDurationNanos ? `${(systemHealth.tickDurationNanos / 1000).toFixed(0)} µs` : '-- µs'}
          subtitle="Discrete step computation"
          icon={<Activity className="w-4 h-4" />}
          accentColor="blue"
        />
        <MetricCard
          title="Kafka Stream State"
          value={activeSimulation?.status === 'RUNNING' ? 'STREAMING' : 'IDLE'}
          subtitle="Simulation topic state"
          icon={<Layers className="w-4 h-4" />}
          accentColor="purple"
        />
        <MetricCard
          title="Telemetry Buffer"
          value={activeSimulation?.status === 'RUNNING' ? 'LIVE' : 'STANDBY'}
          subtitle="Time-series telemetry buffer"
          icon={<Database className="w-4 h-4" />}
          accentColor="cyan"
        />
      </div>

      {/* Trace Log Terminal */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white">Kafka Event & Telemetry Stream</h3>
          <span className="text-xs font-mono text-slate-400">
            Topic: {activeSimulation?.id ? `simulation.live.${activeSimulation.id}` : 'simulation.live'}
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2 max-h-64 overflow-y-auto">
          {activeSimulation?.status === 'RUNNING' ? (
            <p className="text-emerald-400">
              [TICK] {new Date().toISOString()} ClockTickEvent: Speed {speedFactor}x | activeTrains={systemHealth.activeTrainsCount || 0} | lag={systemHealth.simulationLagMs || 0}ms
            </p>
          ) : (
            <p className="text-slate-500 italic py-6 text-center">
              No telemetry events streaming on topic. Start a simulation scenario to stream live Kafka telemetry.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TelemetryPage;
