import React from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { AdminSidebar } from '../../components/navigation/AdminSidebar.jsx';
import { AdminOverview } from './AdminOverview.jsx';
import { TrainManagement } from './TrainManagement.jsx';
import { RefundOperations } from './RefundOperations.jsx';
import { FraudRiskCenter } from './FraudRiskCenter.jsx';
import { AIPromptManagement } from './AIPromptManagement.jsx';
import { STATIONS, MOCK_TRAINS } from '../../data/mockData.js';
import { Layers, MapPin, Activity, Calendar, Ticket, CreditCard } from 'lucide-react';

export const AdminDashboardPage = () => {
  const { activeAdminTab } = useUI();

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      {/* Left Operations Sidebar */}
      <AdminSidebar />

      {/* Main Admin Operations Work Area */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {activeAdminTab === 'OVERVIEW' && <AdminOverview />}
        {activeAdminTab === 'TRAINS' && <TrainManagement />}
        {activeAdminTab === 'REFUNDS' && <RefundOperations />}
        {activeAdminTab === 'FRAUD' && <FraudRiskCenter />}
        {activeAdminTab === 'AI_OPS' && <AIPromptManagement />}

        {/* Stations & Route Network */}
        {activeAdminTab === 'ROUTES' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Station Network & Platform Allocation</h3>
                <p className="text-xs text-slate-500">Active Indian Railway hubs and platform capacity</p>
              </div>
              <span className="text-xs font-mono text-blue-700 font-bold">{STATIONS.length} Stations Active</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {STATIONS.map((stn) => (
                <div key={stn.code} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                      {stn.code}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold">Zone: {stn.zone}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{stn.name}</h4>
                  <p className="text-xs text-slate-500">{stn.city}, {stn.state}</p>
                  <p className="text-[11px] text-emerald-600 font-bold pt-2 border-t border-slate-100">
                    {stn.platforms} Operational Platforms
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Inventory & Coach Heatmap */}
        {activeAdminTab === 'INVENTORY' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900">Coach Inventory & Real-Time Capacity Heatmap</h3>
              <p className="text-xs text-slate-500">Live berth occupancy across active trains</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MOCK_TRAINS.slice(0, 4).map((train) => (
                <div key={train.id} className="p-5 rounded-3xl bg-white border border-slate-200 space-y-4 shadow-xs">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{train.trainNumber}</span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{train.trainName}</h4>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">94% Occupied</span>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {train.coaches.map((c) => (
                      <div key={c.coachId} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                        <span className="text-xs font-mono font-bold text-blue-700">{c.coachId}</span>
                        <span className="block text-[10px] text-slate-500">{c.travelClass}</span>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div className="bg-emerald-500 h-full w-[88%]" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Observability & Logs */}
        {activeAdminTab === 'OBSERVABILITY' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Observability & Trace Telemetry</h3>
                <p className="text-xs text-slate-500">Distributed traces with correlation ID tracking across microservices</p>
              </div>
              <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full font-bold border border-emerald-200">
                ● 100% Healthy
              </span>
            </div>

            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2">
              <p className="text-emerald-400">[INFO] 2026-08-18T10:20:12Z [rc-9a81f] Spring Cloud Gateway: Route /api/v1/trains 200 OK (32ms)</p>
              <p className="text-blue-400">[INFO] 2026-08-18T10:20:14Z [rc-4b72e] Kafka BookingProducer: Emitted BookingConfirmedEvent to topic 'booking.confirmed'</p>
              <p className="text-emerald-400">[INFO] 2026-08-18T10:20:15Z [rc-4b72e] NotificationService: SMS & WhatsApp dispatched for PNR 8427195632</p>
              <p className="text-amber-400">[WARN] 2026-08-18T10:20:16Z [rc-1x90a] PaymentService: Webhook retry attempt #1 resolved via Razorpay Gateway</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
