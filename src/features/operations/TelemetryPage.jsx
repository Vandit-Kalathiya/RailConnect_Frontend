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
          value={`${systemHealth.simulationLagMs || 14} ms`}
          subtitle="Real vs Sim offset"
          icon={<Radio className="w-4 h-4" />}
          accentColor="emerald"
        />
        <MetricCard
          title="Tick Duration"
          value="850 µs"
          subtitle="Discrete step computation"
          icon={<Activity className="w-4 h-4" />}
          accentColor="blue"
        />
        <MetricCard
          title="Kafka Stream Throughput"
          value="1,420 evt/s"
          subtitle="Train position broadcasts"
          icon={<Layers className="w-4 h-4" />}
          accentColor="purple"
        />
        <MetricCard
          title="InfluxDB Points"
          value="48.2k pts"
          subtitle="Time-series telemetry buffer"
          icon={<Database className="w-4 h-4" />}
          accentColor="cyan"
        />
      </div>

      {/* Trace Log Terminal */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white">Kafka Event & Telemetry Stream</h3>
          <span className="text-xs font-mono text-slate-400">Topic: simulation.live.{activeSimulation.id}</span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2 max-h-64 overflow-y-auto">
          <p className="text-emerald-400">[TICK] {new Date().toISOString()} [rc-9a1] ClockTickEvent: Speed {speedFactor}x | activeTrains=6 | lag=14ms</p>
          <p className="text-blue-400">[POSITION] {new Date().toISOString()} [rc-9a1] Train 12951: Speed=128.5kmh | section=SEC-BRC-ANND-01 | progress=42%</p>
          <p className="text-emerald-400">[POSITION] {new Date().toISOString()} [rc-9a1] Train 12009: Speed=115.0kmh | section=SEC-ST-BH-02 | progress=68%</p>
          <p className="text-amber-400">[DISPATCH] {new Date().toISOString()} [rc-9a1] Train 22904: Held at Platform 4 loop line Anand Jn</p>
        </div>
      </div>
    </div>
  );
};

export default TelemetryPage;
