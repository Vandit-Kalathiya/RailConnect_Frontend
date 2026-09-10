import React, { useState, useEffect } from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { AdminSidebar } from '../../components/navigation/AdminSidebar.jsx';
import { AdminOverview } from './AdminOverview.jsx';
import { AiStrategicBriefing } from '../../components/admin/AiStrategicBriefing.jsx';
import { TrainManagement } from './TrainManagement.jsx';
import { RefundOperations } from './RefundOperations.jsx';
import { FraudRiskCenter } from './FraudRiskCenter.jsx';
import { AIPromptManagement } from './AIPromptManagement.jsx';
import { adminService } from '../../services/api/adminService.js';
import { Layers, MapPin, Activity, Calendar, Ticket, CreditCard, ShieldAlert, Sparkles } from 'lucide-react';

export const AdminDashboardPage = () => {
  const { activeAdminTab } = useUI();
  const { isAdmin, isOperator, isAnalyst, isAuthenticated } = useAuth();
  const [trains, setTrains] = useState([]);
  const isAuthorized = isAdmin || isOperator || isAnalyst;

  useEffect(() => {
    if (!isAuthenticated) return;
    adminService.getTrains()
      .then((res) => {
        setTrains(Array.isArray(res) ? res : res?.data || []);
      })
      .catch(() => setTrains([]));
  }, [isAuthenticated]);

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Left Operations Sidebar */}
      <AdminSidebar />

      {/* Main Admin Operations Work Area */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Role Gate Guardrail */}
        {!isAuthorized && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 text-amber-500" />
            <div>
              <p className="font-bold">Privileged Operations Workspace</p>
              <p className="opacity-90">
                You are viewing simulated operational metrics. Live write actions require verified ADMIN or OPERATOR credentials.
              </p>
            </div>
          </div>
        )}

        {activeAdminTab === 'OVERVIEW' && <AdminOverview />}
        {activeAdminTab === 'AI_INSIGHTS' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Operations Intelligence & Dispatch Insights
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  AI-synthesized telemetry, bottleneck identification, and actionable train regulation directives
                </p>
              </div>
              <span className="px-3 py-1 text-xs font-mono font-bold rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                LLM Analysis Grounded
              </span>
            </div>

            <AiStrategicBriefing />
          </div>
        )}
        {activeAdminTab === 'TRAINS' && <TrainManagement />}
        {activeAdminTab === 'REFUNDS' && <RefundOperations />}
        {activeAdminTab === 'FRAUD' && <FraudRiskCenter />}
        {activeAdminTab === 'AI_OPS' && <AIPromptManagement />}

        {/* Stations & Route Network */}
        {activeAdminTab === 'ROUTES' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Station Network & Platform Allocation</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Active Indian Railway hubs and platform capacity</p>
              </div>
              <span className="text-xs font-mono text-blue-700 dark:text-blue-400 font-bold">{STATIONS.length} Stations Active</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {STATIONS.map((stn) => (
                <div key={stn.code} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                      {stn.code}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Zone: {stn.zone}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{stn.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{stn.city}, {stn.state}</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold pt-2 border-t border-slate-100 dark:border-slate-800">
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
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Coach Inventory & Real-Time Capacity Heatmap</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Live berth occupancy across active trains</p>
            </div>

            {trains.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
                <Ticket className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No Active Train Inventory Records</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  No train schedules or coach capacity data found in the railway database.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trains.slice(0, 4).map((train) => (
                  <div key={train.id || train.trainNumber} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs transition-colors">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">{train.trainNumber}</span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{train.trainName}</h4>
                      </div>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Live Telemetry</span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {(train.coaches || []).map((c) => (
                        <div key={c.coachId} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center">
                          <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">{c.coachId}</span>
                          <span className="block text-[10px] text-slate-500 dark:text-slate-400">{c.travelClass}</span>
                          <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                            <div className="bg-emerald-500 h-full w-[88%]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Observability & Logs */}
        {activeAdminTab === 'OBSERVABILITY' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between transition-colors">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Observability & Trace Telemetry</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Distributed traces with correlation ID tracking across microservices</p>
              </div>
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-3 py-1 rounded-full font-bold border border-emerald-200 dark:border-emerald-900">
                ● 100% Healthy
              </span>
            </div>

            <div className="bg-slate-900 dark:bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2">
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
