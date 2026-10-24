import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { History, Camera, RotateCcw } from "lucide-react";
import { PageTransition, Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const SnapshotsPage = () => {
  useSimulation();
  const [snapshots] = useState([]);

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Simulation State Snapshots</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Point-in-time state captures and historical simulation state restore checkpoints
          </p>
        </div>

        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-sm">
          <Camera className="w-4 h-4" />
          <span>Capture Current State</span>
        </button>
      </div>

      {/* Snapshots Grid */}
      {snapshots.length === 0 ? (
        <EmptyState
          icon={<Camera className="w-8 h-8" />}
          title="No snapshots captured"
          description={'No checkpoint snapshots captured yet. Click "Capture Current State" to save a simulation snapshot.'}
        />
      ) : (
        <Stagger stagger={0.03} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {snapshots.map((s) => (
            <StaggerItem key={s.id}>
              <MotionCard
                className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] space-y-4 flex flex-col justify-between h-full"
              >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-400">{s.id}</span>
                  <span className="text-[10px] font-mono text-[var(--muted-foreground)]">
                    {new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[var(--foreground)]">{s.name}</h4>
                <div className="p-3 bg-[var(--surface-sunken)] rounded-xl border border-[var(--border)] space-y-1 text-xs font-mono">
                  <div className="text-[var(--muted-foreground)]">Active Trains: <strong className="text-[var(--foreground)]">{s.activeTrains}</strong></div>
                  <div className="text-[var(--muted-foreground)]">Simulation Time: <strong className="text-blue-300">{s.simulationTime}</strong></div>
                  <div className="text-[var(--muted-foreground)]">Speed: <strong className="text-[var(--foreground)]">{s.speedFactor}×</strong></div>
                </div>
              </div>

              <button className="w-full py-2 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--foreground)] text-xs font-semibold transition-colors cursor-pointer border border-[var(--border-strong)] flex items-center justify-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Simulation State</span>
              </button>
              </MotionCard>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </PageTransition>
  );
};

export default SnapshotsPage;
