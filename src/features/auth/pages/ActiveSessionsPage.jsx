import { useCallback, useState } from 'react';
import { useAsyncResource } from '../../../hooks/useAsyncResource.js';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog.jsx';
import { useAuth } from "../../../context/useAuth.js";
import { useUI } from "../../../context/useUI.js";
import { authApi } from '../api/authApi.js';
import { Laptop, Smartphone, Trash2, LogOut, ArrowLeft, Clock, RefreshCw } from "lucide-react";

export const ActiveSessionsPage = () => {
  const { logoutAll, isAuthenticated } = useAuth();
  const { navigateTo } = useUI();

  const [isRevoking, setIsRevoking] = useState(false);
  const [revokingId, setRevokingId] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [actionError, setActionError] = useState('');
  const load = useCallback(async () => {
    const response = await authApi.getSessions();
    return Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : [];
  }, []);
  const { data, loading: isLoading, error: loadError, refresh: fetchSessions } = useAsyncResource(load, { enabled: isAuthenticated });
  const sessions = data || [];
  const handleRevoke = async (sessionId) => {
    setRevokingId(sessionId);
    setActionError('');
    try {
      await authApi.revokeSession(sessionId);
      fetchSessions();
      setConfirmation(null);
    } catch {
      setActionError('The session could not be revoked. Please try again.');
    } finally {
      setRevokingId(null);
    }
  };

  const handleLogoutAll = async () => {

    setIsRevoking(true);
    try {
      await logoutAll();
      navigateTo('LOGIN');
    } catch {
      setActionError('Could not sign out the sessions. Please try again.');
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
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              aria-label="Back to account" onClick={() => navigateTo('ACCOUNT')}
              className="p-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] hover:bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-xl font-extrabold text-[var(--foreground)]">Active Device Sessions</h2>
              <p className="text-xs text-[var(--muted-foreground)]">Manage signed-in browsers, devices, and active security tokens</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchSessions}
              disabled={isLoading}
              className="p-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] hover:bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
              title="Refresh sessions" aria-label="Refresh sessions"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => { setActionError(''); setConfirmation('all'); }}
              disabled={isRevoking}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer shadow-sm disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out All Other Devices</span>
            </button>
          </div>
        </div>

        <ConfirmDialog isOpen={Boolean(confirmation)} onClose={() => setConfirmation(null)} onConfirm={() => confirmation === 'all' ? handleLogoutAll() : handleRevoke(confirmation)} title="Sign out devices?" description="Selected sessions will lose access and need to sign in again." confirmLabel="Sign out" isLoading={isRevoking || Boolean(revokingId)} error={actionError} />
        {loadError && <p role="alert" className="rounded-xl border border-rose-800 p-4 text-sm text-rose-300">Sessions could not be loaded. Use Refresh sessions to try again.</p>}
        {!isLoading && !loadError && sessions.length === 0 && <p className="text-sm text-[var(--muted-foreground)]">No session records were returned.</p>}
        {/* Sessions List */}
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 bg-[var(--surface-sunken)] border border-[var(--border)] rounded-2xl" />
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
                  className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--shadow-lg)] ${
                    ses.currentSession
                      ? 'bg-teal-950/40 border-teal-500/60 shadow-teal-900/10'
                      : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className={`p-3 rounded-xl border shrink-0 ${
                      ses.currentSession
                        ? 'bg-teal-900/40 border-teal-500/40 text-teal-300'
                        : 'bg-[var(--surface-sunken)] border-[var(--border)] text-[var(--muted-foreground)]'
                    }`}>
                      {isMobile ? <Smartphone className="w-5 h-5" /> : <Laptop className="w-5 h-5" />}
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--foreground)] text-sm">
                          {isMobile ? 'Mobile Device' : 'Desktop Browser'}
                        </span>
                        {ses.currentSession && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-800 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>This Device (Current)</span>
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-[var(--muted-foreground)] font-mono">
                        IP: <span className="text-[var(--muted-foreground)]">{ip}</span> · Session: <span className="text-teal-400">{ses.sessionId}</span>
                      </p>

                      <p className="text-[10px] text-[var(--muted-foreground)] truncate max-w-md font-mono" title={rawDevice}>
                        {rawDevice || 'RailConnect Web Client'}
                      </p>

                      <div className="flex items-center gap-3 text-[10px] text-[var(--muted-foreground)] pt-1 font-mono">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[var(--muted-foreground)]" />
                          <span>Started: {createdStr}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {!ses.currentSession && (
                    <button
                      onClick={() => { setActionError(''); setConfirmation(ses.sessionId); }}
                      disabled={revokingId === ses.sessionId}
                      className="self-end sm:self-center px-3.5 py-2 rounded-xl bg-[var(--secondary)] hover:bg-rose-950 hover:text-rose-400 border border-[var(--border-strong)] text-[var(--muted-foreground)] text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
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
