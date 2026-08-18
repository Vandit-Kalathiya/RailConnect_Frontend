import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api/adminService.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { RotateCcw, CheckCircle2, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';

export const RefundOperations = () => {
  const { showToast } = useNotification();
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    adminService.getRefundQueue().then((res) => {
      setQueue(res.data || []);
    });
  }, []);

  const handleApprove = async (id) => {
    await adminService.approveRefund(id);
    setQueue((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'SETTLED', slaStatus: 'COMPLETED' } : item
      )
    );
    showToast('success', 'Refund Settled', `Refund ${id} has been approved and settled.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Refund SLA Operations Queue</h3>
          <p className="text-xs text-slate-500">Automatic & manual settlement queue with 24-hour banking SLA tracking</p>
        </div>
        <span className="text-xs font-mono text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full font-bold">
          {queue.filter((q) => q.status !== 'SETTLED').length} Action Required
        </span>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-700 uppercase font-bold border-b border-slate-200">
              <th className="p-3.5">Refund ID / PNR</th>
              <th className="p-3.5">Passenger</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Method</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">SLA Health</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
            {queue.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="p-3.5">
                  <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{item.id}</span>
                  <span className="text-[10px] text-slate-500 block font-mono mt-0.5">PNR: {item.pnr}</span>
                </td>
                <td className="p-3.5 font-bold text-slate-900">{item.passenger}</td>
                <td className="p-3.5 font-bold font-mono text-emerald-600">₹{item.amount}</td>
                <td className="p-3.5 text-slate-600">{item.method}</td>
                <td className="p-3.5">
                  <StatusBadge status={item.status} />
                </td>
                <td className="p-3.5">
                  {item.slaStatus === 'BREACH_RISK' ? (
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200 flex items-center gap-1 w-max">
                      <AlertTriangle className="w-3 h-3" /> SLA Risk
                    </span>
                  ) : item.slaStatus === 'COMPLETED' ? (
                    <span className="text-emerald-600 text-[10px] font-bold">Settled</span>
                  ) : (
                    <span className="text-blue-600 text-[10px] font-bold">On Track (14m)</span>
                  )}
                </td>
                <td className="p-3.5 text-right">
                  {item.status !== 'SETTLED' ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleApprove(item.id)}
                      className="text-xs font-bold"
                    >
                      Approve & Settle
                    </Button>
                  ) : (
                    <span className="text-xs text-emerald-600 font-semibold flex items-center justify-end gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
