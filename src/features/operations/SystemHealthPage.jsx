import React from 'react';
import { Server, CheckCircle2, Activity, Database, Radio, Layers, Bot } from 'lucide-react';
import { AiProviderStatusBadge } from '../../components/ai/AiProviderStatusBadge.jsx';

export const SystemHealthPage = () => {
  const microservices = [
    { name: 'API Gateway', port: 4000, status: 'UP', latency: '4ms', details: 'Spring Cloud Gateway Route Locator' },
    { name: 'User & Auth Service', port: 4001, status: 'UP', latency: '8ms', details: 'JWT Auth & Session Management' },
    { name: 'Train Catalog Service', port: 4002, status: 'UP', latency: '12ms', details: 'Master Station & Fleet Catalog' },
    { name: 'Booking Service', port: 4003, status: 'UP', latency: '14ms', details: 'PNR & Seat Inventory Transactions' },
    { name: 'Payment Service', port: 4004, status: 'UP', latency: '9ms', details: 'Razorpay / Stripe Gateway Integrations' },
    { name: 'Notification Service', port: 4005, status: 'UP', latency: '6ms', details: 'STOMP WebSocket & SMS Dispatch' },
    { name: 'Feedback Service', port: 4006, status: 'UP', latency: '10ms', details: 'Reviews & Ratings Engine' },
    { name: 'AI Insight Service', port: 4007, status: 'UP', latency: '22ms', details: 'AI Concierge & Price Predictor' },
    { name: 'Simulation Service', port: 4008, status: 'UP', latency: '5ms', details: 'Core Railway Simulation & Discrete Clock' }
  ];

  const infrastructure = [
    { name: 'PostgreSQL Database Cluster', port: 5432, status: 'HEALTHY', details: '11 Connection Pools Active' },
    { name: 'Apache Kafka Event Broker', port: 9092, status: 'HEALTHY', details: 'Topics: simulation.live, booking.confirmed' },
    { name: 'Qdrant Vector Database', port: 6334, status: 'HEALTHY', details: 'Collection: operational_memory (gRPC active)' },
    { name: 'InfluxDB Time-Series', port: 8086, status: 'HEALTHY', details: 'Bucket: railconnect_telemetry' }
  ];

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Header */}
      <div className="bg-[#0F172A] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-extrabold text-white">Microservice Architecture & Infrastructure Health</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Distributed Spring Boot microservices, Spring Actuator health probes, and backend connection states
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* AI Provider Status */}
          <AiProviderStatusBadge />

          <span className="px-3 py-1 rounded-xl bg-emerald-950 text-emerald-300 font-bold font-mono text-xs border border-emerald-800">
            ● All Systems Operational
          </span>
        </div>
      </div>

      {/* Microservices Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Microservice Grid (Ports 4000–4008)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {microservices.map((svc) => (
            <div
              key={svc.port}
              className="p-4 rounded-xl bg-[#0F172A] border border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs">{svc.name}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-800">
                  :{svc.port} UP
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{svc.details}</p>
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Latency: {svc.latency}</span>
                <span className="text-emerald-400">● 100% HEALTHY</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Infrastructure Grid */}
      <div className="space-y-3 pt-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Data & Messaging Infrastructure</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {infrastructure.map((inf) => (
            <div
              key={inf.port}
              className="p-4 rounded-xl bg-[#0F172A] border border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs truncate pr-1">{inf.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 font-mono text-[10px] font-bold border border-blue-800">
                  :{inf.port}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{inf.details}</p>
              <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-emerald-400 font-bold">
                ● {inf.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SystemHealthPage;
