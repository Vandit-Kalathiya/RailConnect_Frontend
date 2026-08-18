import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api/adminService.js';
import { ADMIN_KPIS } from '../../data/mockData.js';
import { 
  TrendingUp, 
  Users, 
  CreditCard, 
  AlertTriangle, 
  RotateCcw, 
  Activity, 
  ShieldCheck, 
  Sparkles, 
  Server,
  Train
} from 'lucide-react';

export const AdminOverview = () => {
  const [kpis, setKpis] = useState(ADMIN_KPIS);

  useEffect(() => {
    adminService.getKPIs().then((res) => {
      if (res.data) setKpis(res.data);
    });
  }, []);

  const cards = [
    { label: "Today's Bookings", value: kpis.bookingsToday?.toLocaleString() || '48,920', growth: kpis.bookingsGrowth, icon: <Train className="w-5 h-5 text-blue-600" />, sub: '12.4% vs last week' },
    { label: "Gross Revenue", value: kpis.revenueToday || '₹6.82 Cr', growth: kpis.revenueGrowth, icon: <CreditCard className="w-5 h-5 text-emerald-600" />, sub: '18.1% surge' },
    { label: "Gateway Success Rate", value: `${kpis.paymentSuccessRate || 99.42}%`, growth: 'High SLA', icon: <ShieldCheck className="w-5 h-5 text-indigo-600" />, sub: '256-Bit TLS' },
    { label: "Active Train Fleet", value: `${kpis.activeFleetTrains || 1428} Trains`, growth: '94.6% Occupancy', icon: <Activity className="w-5 h-5 text-sky-600" />, sub: 'Zero route blocks' }
  ];

  return (
    <div className="space-y-6">
      {/* Top Operations Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Railway Operations Command Center
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              ● All Microservices Healthy
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time PRS booking telemetry, settlement queues, and AI inference latency
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200">
            Last Synced: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 hover:border-slate-300 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">{c.label}</span>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">{c.icon}</div>
            </div>

            <div>
              <span className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 block leading-tight">
                {c.value}
              </span>
              <div className="flex items-center justify-between text-[11px] mt-1">
                <span className="text-emerald-600 font-bold">{c.growth}</span>
                <span className="text-slate-400">{c.sub}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hourly Tatkal Booking Velocity Chart (Visual Bar Grid) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Hourly Booking Velocity & Tatkal Burst Surges (TPS)
            </h3>
            <p className="text-xs text-slate-500">Live transactions per second across all 16 zonal railways</p>
          </div>
          <span className="text-xs font-mono text-blue-600 font-bold">Peak: 1,420 TPS @ 10:00 AM (AC Tatkal)</span>
        </div>

        <div className="h-44 flex items-end gap-2 pt-4 border-b border-slate-100">
          {[20, 15, 12, 18, 45, 90, 85, 100, 75, 60, 50, 45, 40, 55, 65, 80, 70, 60, 50, 40, 35, 30, 25, 20].map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
              <div
                style={{ height: `${h}%` }}
                className={`w-full rounded-t-md transition-all ${
                  h === 100
                    ? 'bg-blue-600 shadow-sm shadow-blue-500/30'
                    : h > 60
                    ? 'bg-blue-500/80 hover:bg-blue-600'
                    : 'bg-slate-200 hover:bg-slate-300'
                }`}
              />
              <span className="text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity absolute -top-5">
                {h * 14}
              </span>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] font-mono text-slate-400 pt-1">
          <span>00:00</span>
          <span>06:00</span>
          <span className="font-bold text-blue-600">10:00 (AC Tatkal)</span>
          <span className="font-bold text-blue-600">11:00 (SL Tatkal)</span>
          <span>18:00</span>
          <span>23:59</span>
        </div>
      </div>
    </div>
  );
};
