
import { useSimulation } from "../../context/useSimulation.js";
import { Server } from "lucide-react";
import { AiProviderStatusBadge } from '../../components/ai/AiProviderStatusBadge.jsx';
import { PageTransition, Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';

export const SystemHealthPage = () => {
  const { systemHealth } = useSimulation();

  const microservices = [
    { name: 'API Gateway', port: 4000, status: systemHealth.gateway || 'UP', details: 'Spring Cloud Gateway Route Locator' },
    { name: 'User & Auth Service', port: 4001, status: systemHealth.gateway === 'UP' ? 'UP' : 'UNKNOWN', details: 'JWT Auth & Session Management' },
    { name: 'Train Catalog Service', port: 4002, status: systemHealth.catalogService || 'UP', details: 'Master Station & Fleet Catalog' },
    { name: 'Booking Service', port: 4003, status: systemHealth.gateway === 'UP' ? 'UP' : 'UNKNOWN', details: 'PNR & Seat Inventory Transactions' },
    { name: 'Payment Service', port: 4004, status: systemHealth.gateway === 'UP' ? 'UP' : 'UNKNOWN', details: 'Razorpay / Stripe Gateway Integrations' },
    { name: 'Notification Service', port: 4005, status: systemHealth.gateway === 'UP' ? 'UP' : 'UNKNOWN', details: 'STOMP WebSocket & SMS Dispatch' },
    { name: 'Feedback Service', port: 4006, status: systemHealth.gateway === 'UP' ? 'UP' : 'UNKNOWN', details: 'Reviews & Ratings Engine' },
    { name: 'AI Insight Service', port: 4007, status: systemHealth.gateway === 'UP' ? 'UP' : 'UNKNOWN', details: 'AI Concierge & Price Predictor' },
    { name: 'Simulation Service', port: 4008, status: systemHealth.simulationService || 'UP', details: 'Core Railway Simulation & Discrete Clock' }
  ];

  const infrastructure = [
    { name: 'PostgreSQL Database Cluster', port: 5432, status: systemHealth.gateway === 'UP' ? 'HEALTHY' : 'STANDBY', details: 'Database Connection Pools' },
    { name: 'Apache Kafka Event Broker', port: 9092, status: systemHealth.kafka || 'HEALTHY', details: 'Topic Stream Broker' },
    { name: 'Qdrant Vector Database', port: 6334, status: systemHealth.qdrant || 'HEALTHY', details: 'Vector Operational Memory' },
    { name: 'InfluxDB Time-Series', port: 8086, status: systemHealth.influx || 'HEALTHY', details: 'Telemetry Time-Series Store' }
  ];

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Microservice Architecture & Infrastructure Health</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Distributed Spring Boot microservices, Spring Actuator health probes, and backend connection states
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* AI Provider Status */}
          <AiProviderStatusBadge />

          <span className="px-3 py-1 rounded-xl bg-emerald-950 text-emerald-300 font-bold font-mono text-xs border border-emerald-800">
            ● Gateway Active
          </span>
        </div>
      </div>

      {/* Microservices Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Microservice Grid (Ports 4000–4008)</h3>
        <Stagger stagger={0.02} className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {microservices.map((svc) => (
            <StaggerItem key={svc.port}>
            <MotionCard
              className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-2 h-full"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--foreground)] text-xs">{svc.name}</span>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold border ${
                  svc.status === 'UP'
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                    : 'bg-amber-950 text-amber-400 border-amber-800'
                }`}>
                  :{svc.port} {svc.status}
                </span>
              </div>
              <p className="text-[11px] text-[var(--muted-foreground)]">{svc.details}</p>
              <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-[10px] font-mono text-[var(--muted-foreground)]">
                <span>Port: {svc.port}</span>
                <span className="text-emerald-400">● {svc.status}</span>
              </div>
            </MotionCard>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      {/* Infrastructure Grid */}
      <div className="space-y-3 pt-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Data & Messaging Infrastructure</h3>
        <Stagger stagger={0.02} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {infrastructure.map((inf) => (
            <StaggerItem key={inf.port}>
            <MotionCard
              className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-2 h-full"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--foreground)] text-xs truncate pr-1">{inf.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 font-mono text-[10px] font-bold border border-blue-800">
                  :{inf.port}
                </span>
              </div>
              <p className="text-[11px] text-[var(--muted-foreground)]">{inf.details}</p>
              <div className="pt-2 border-t border-[var(--border)] text-[10px] font-mono text-emerald-400 font-bold">
                ● {inf.status}
              </div>
            </MotionCard>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </PageTransition>
  );
};

export default SystemHealthPage;
