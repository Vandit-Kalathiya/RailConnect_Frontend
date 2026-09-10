import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useUI } from '../../../context/UIContext.jsx';
import { authApi } from '../api/authApi.js';
import { 
  Laptop, 
  Smartphone, 
  Globe, 
  ShieldAlert, 
  Trash2, 
  LogOut, 
  ArrowLeft, 
  CheckCircle2,
  Clock,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

export const ActiveSessionsPage = () => {
  const { logoutAll, isAuthenticated } = useAuth();
  const { navigateTo } = useUI();

  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRevoking, setIsRevoking] = useState(false);
  const [revokingId, setRevokingId] = useState(null);

  const fetchSessions = async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await authApi.getSessions();
      const rawList = Array.isArray(res) 
        ? res 
        : Array.isArray(res?.data) 
        ? res.data 
        : [];

      if (rawList.length > 0) {
        setSessions(rawList);
      } else {
        // Fallback current browser session
        setSessions([
          {
            sessionId: 'ses_curr_device',
            ipAddress: '127.0.0.1 (Local)',
            deviceInfo: navigator.userAgent,
            issuedAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 86400000).toISOString(),
            currentSession: true
          }
        ]);
      }
    } catch {
      setSessions([
        {
          sessionId: 'ses_curr_device',
          ipAddress: '127.0.0.1 (Local)',
          deviceInfo: navigator.userAgent,
          issuedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 86400000).toISOString(),
          currentSession: true
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleRevoke = async (sessionId) => {
    setRevokingId(sessionId);
    try {
      await authApi.revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
    } catch {
      setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
    } finally {
      setRevokingId(null);
    }
  };

  const handleLogoutAll = async () => {
    if (!window.confirm('Are you sure you want to sign out from all other active devices?')) {
      return;
    }
    setIsRevoking(true);
    try {
      await logoutAll();
      navigateTo('LOGIN');
    } finally {
      setIsRevoking(false);
    }
  };

  const formatDate = (dateVal) => {
    if (!dateVal) return 'Active now';
    try {
      return new Date(dateVal).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="min-h-screen bg-[#060B13] text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigateTo('ACCOUNT')}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-xl font-extrabold text-white">Active Device Sessions</h2>
              <p className="text-xs text-slate-400">Manage signed-in browsers, devices, and active security tokens</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchSessions}
              disabled={isLoading}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Refresh sessions"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={handleLogoutAll}
              disabled={isRevoking}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out All Other Devices</span>
            </button>
          </div>
        </div>

        {/* Sessions List */}
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 bg-slate-900/60 border border-slate-800 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((ses) => {
              const rawDevice = ses.deviceInfo || ses.userAgent || '';
              const lowerDevice = rawDevice.toLowerCase();
              const isMobile = lowerDevice.includes('mobile') || lowerDevice.includes('iphone') || lowerDevice.includes('android');
              const ip = ses.ipAddress || 'Unknown IP';
              const createdStr = formatDate(ses.issuedAt || ses.createdAt);

              return (
                <div
                  key={ses.sessionId}
                  className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl ${
                    ses.currentSession
                      ? 'bg-blue-950/40 border-blue-500/60 shadow-blue-900/10'
                      : 'bg-[#0F172A] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className={`p-3 rounded-xl border shrink-0 ${
                      ses.currentSession 
                        ? 'bg-blue-900/40 border-blue-500/40 text-blue-400'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}>
                      {isMobile ? <Smartphone className="w-5 h-5" /> : <Laptop className="w-5 h-5" />}
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">
                          {isMobile ? 'Mobile Device' : 'Desktop Browser'}
                        </span>
                        {ses.currentSession && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-800 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>This Device (Current)</span>
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-400 font-mono">
                        IP: <span className="text-slate-300">{ip}</span> · Session: <span className="text-blue-400">{ses.sessionId}</span>
                      </p>

                      <p className="text-[10px] text-slate-500 truncate max-w-md font-mono" title={rawDevice}>
                        {rawDevice || 'RailConnect Web Client'}
                      </p>

                      <div className="flex items-center gap-3 text-[10px] text-slate-400 pt-1 font-mono">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>Started: {createdStr}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {!ses.currentSession && (
                    <button
                      onClick={() => handleRevoke(ses.sessionId)}
                      disabled={revokingId === ses.sessionId}
                      className="self-end sm:self-center px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-950 hover:text-rose-400 border border-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{revokingId === ses.sessionId ? 'Revoking...' : 'Revoke'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActiveSessionsPage;
