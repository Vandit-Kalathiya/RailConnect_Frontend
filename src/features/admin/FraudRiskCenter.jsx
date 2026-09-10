import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api/adminService.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ShieldAlert, ShieldCheck, AlertTriangle, Eye, Ban, Check } from 'lucide-react';

export const FraudRiskCenter = () => {
  const { showToast } = useNotification();
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    adminService.getFraudAlerts().then((res) => {
      setAlerts(Array.isArray(res) ? res : res?.data || []);
    });
  }, []);

  const handleResolve = (id, action) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    showToast('info', 'Alert Resolved', `Action ${action} applied to incident ${id}.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Fraud & Tatkal Bot Risk Intelligence</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Automated bot detection, card velocity anomalies, and unauthorized seat scalping</p>
        </div>
        <span className="text-xs font-mono text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-900 px-3 py-1 rounded-full font-bold">
          {alerts.length} Active Anomaly Alerts
        </span>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="text-center py-10 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-900 dark:text-white">No Security Anomalies Detected</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              All transactions and Tatkal booking traffic are operating within verified legitimate parameters.
            </p>
          </div>
        ) : (
          alerts.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      item.score > 80
                        ? 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                        : 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900'
                    }`}
                  >
                    RISK SCORE: {item.score}/100
                  </span>
                  <span className="font-mono text-xs text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">{item.id}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">PNR: {item.pnr}</span>
                </div>

                <span className="text-[11px] text-slate-400 dark:text-slate-500">{item.time}</span>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong className="text-amber-700 dark:text-amber-400">Detection Trigger:</strong> {item.reason}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-slate-500 dark:text-slate-400">User: <strong className="text-slate-900 dark:text-white font-mono">{item.user}</strong></span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleResolve(item.id, 'APPROVED')}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Approve Legitimacy
                  </button>
                  <button
                    onClick={() => handleResolve(item.id, 'BLOCKED')}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs transition-colors"
                  >
                    <Ban className="w-3.5 h-3.5" /> Block & Cancel PNR
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
