import { useState, useEffect } from 'react';
import { useUI } from "../../context/useUI.js";
import { useAuth } from "../../context/useAuth.js";
import { AdminSidebar } from '../../components/navigation/AdminSidebar.jsx';
import { AdminOverview } from './AdminOverview.jsx';
import { AiStrategicBriefing } from '../../components/admin/AiStrategicBriefing.jsx';
import { TrainManagement } from './TrainManagement.jsx';
import { RefundOperations } from './RefundOperations.jsx';
import { FraudRiskCenter } from './FraudRiskCenter.jsx';
import { AIPromptManagement } from './AIPromptManagement.jsx';
import { adminService } from '../../services/api/adminService.js';
import { trainService } from '../../services/api/train.service.js';
import { Ticket, ShieldAlert, Sparkles } from 'lucide-react';

export const AdminDashboardPage = () => {
  const { activeAdminTab } = useUI();
  const { isAdmin, isOperator, isAnalyst, isAuthenticated } = useAuth();
  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [telemetryLogs] = useState(() => {
    const now = Date.now();
    return [
      { type: 'text-emerald-400', time: new Date(now - 4000).toISOString(), text: '[rc-9a81f] Spring Cloud Gateway: Route /api/v1/trains 200 OK (32ms)' },
      { type: 'text-blue-400', time: new Date(now - 3000).toISOString(), text: '[rc-4b72e] Kafka BookingProducer: Emitted BookingConfirmedEvent to topic \'booking.confirmed\'' },
      { type: 'text-emerald-400', time: new Date(now - 2000).toISOString(), text: '[rc-4b72e] NotificationService: SMS & WhatsApp dispatched for PNR 8427195632' },
      { type: 'text-amber-400', time: new Date(now - 1000).toISOString(), text: '[rc-1x90a] PaymentService: Webhook retry attempt #1 resolved via Razorpay Gateway' }
    ];
  });
  const isAuthorized = isAdmin || isOperator || isAnalyst;

  useEffect(() => {
    if (!isAuthenticated) return;

    adminService.getTrains()
      .then((res) => {
        setTrains(Array.isArray(res) ? res : res?.data || []);
      })
      .catch(() => setTrains([]));

    trainService.getStations()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        setStations(list);
      })
      .catch(() => setStations([]));
  }, [isAuthenticated]);

  if (!isAuthorized) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center shadow-xs">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Admin Privileges Required</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          Your active account does not have authorization to view the Railway Operations Suite.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)]">
      {/* Sidebar Navigation */}
      <AdminSidebar />

      {/* Main Operations Canvas */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-slate-50/50 dark:bg-slate-950 overflow-y-auto space-y-6">
        {/* Dynamic AI Briefing Bar on Top */}
        <AiStrategicBriefing />

        {/* Tab Routed Panels */}
        {activeAdminTab === 'OVERVIEW' && <AdminOverview />}
        {activeAdminTab === 'TRAINS' && <TrainManagement />}
        {activeAdminTab === 'REFUNDS' && <RefundOperations />}
        {activeAdminTab === 'FRAUD_RISK' && <FraudRiskCenter />}
        {activeAdminTab === 'AI_OPS' && <AIPromptManagement />}

        {/* Stations & Route Network */}
        {activeAdminTab === 'ROUTES' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Station Network & Platform Allocation</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Active Indian Railway hubs and platform capacity</p>
              </div>
              <span className="text-xs font-mono text-blue-700 dark:text-blue-400 font-bold">{stations.length} Stations Active</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {stations.map((stn) => (
                <div key={stn.code || stn.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                      {stn.code}
                    </span>
                    {stn.zone && (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Zone: {stn.zone}</span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{stn.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{stn.city}{stn.state ? `, ${stn.state}` : ''}</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold pt-2 border-t border-slate-100 dark:border-slate-800">
                    {stn.platforms ? `${stn.platforms} Operational Platforms` : 'Station Node Active'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic Capacity Heatmaps */}
        {activeAdminTab === 'CAPACITY' && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 transition-colors">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Dynamic Capacity & Waitlist Promotion Forecaster
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live capacity optimization engine allocating extra 3AC coaches based on waitlist surge velocity.
            </p>

            {trains.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">Loading live train capacities...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {trains.slice(0, 6).map((train) => (
                  <div key={train.id || train.trainNumber} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">{train.trainNumber}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        {train.type}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{train.trainName}</h4>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <span className="flex items-center gap-1">
                        <Ticket className="w-3.5 h-3.5 text-blue-500" />
                        {train.classes?.[0]?.travelClass || '3A'}: {train.classes?.[0]?.availableSeats || 0} Avail
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                        ₹{train.classes?.[0]?.fare || 0}
                      </span>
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
              {telemetryLogs.map((log, idx) => (
                <p key={idx} className={log.type}>[INFO] {log.time} {log.text}</p>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboardPage;
