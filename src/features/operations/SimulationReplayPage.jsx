import { useState } from "react";
import { useSimulation } from "../../context/useSimulation.js";
import { LinearRailwayVisualizer } from '../../components/visualizers/LinearRailwayVisualizer.jsx';
import { RotateCcw, Play, Pause, Rewind, FastForward } from "lucide-react";
import { motion, PageTransition } from '../../components/ui/Motion.jsx';

export const SimulationReplayPage = () => {
  useSimulation();

  const [replayTimeOffset, setReplayTimeOffset] = useState(45); // Minutes into simulation
  const [isPlaying, setIsPlaying] = useState(false);


  const formatReplayTime = (offsetMinutes) => {
    const base = new Date();
    base.setHours(16, 0, 0, 0);
    const target = new Date(base.getTime() + offsetMinutes * 60000);
    return target.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <PageTransition className="space-y-6 text-[var(--foreground)]">
      {/* Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-extrabold text-[var(--foreground)]">Simulation Replay Studio & Post-Event Inspection</h2>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Scrub backward and forward across historical operational simulation timeline ticks
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1 rounded-xl bg-blue-950 text-blue-300 font-bold border border-blue-800">
            Replay Clock: {formatReplayTime(replayTimeOffset)}
          </span>
        </div>
      </div>

      {/* Visualizer at Replay Timestamp */}
      <LinearRailwayVisualizer />

      {/* Replay Scrubber Controls */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-[var(--shadow-lg)] space-y-5">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
            Historical Time Scrubber (00:00 → 04:00 Horizon)
          </span>
          <span className="text-xs font-mono text-blue-400 font-bold">
            T + <motion.span key={replayTimeOffset} initial={{ y: 4, opacity: 0.5 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.18 }}>{replayTimeOffset}</motion.span> min
          </span>
        </div>

        {/* Timeline Slider */}
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="240"
            value={replayTimeOffset}
            onChange={(e) => setReplayTimeOffset(Number(e.target.value))}
            className="w-full accent-blue-500 cursor-pointer h-2 bg-[var(--secondary)] rounded-lg"
          />
          <div className="flex justify-between text-[10px] font-mono text-[var(--muted-foreground)]">
            <span>16:00 (Start)</span>
            <span>17:00</span>
            <span>18:00 (Surat Influx)</span>
            <span>19:00</span>
            <span>20:00 (Peak Dwell)</span>
          </div>
        </div>

        {/* Playback Transport Buttons */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setReplayTimeOffset(Math.max(0, replayTimeOffset - 10))}
            className="p-2.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer border border-[var(--border)]"
            title="Step Back 10 min"
          >
            <Rewind className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-2"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? 'Pause Replay' : 'Play Replay'}</span>
          </button>

          <button
            onClick={() => setReplayTimeOffset(Math.min(240, replayTimeOffset + 10))}
            className="p-2.5 rounded-xl bg-[var(--secondary)] hover:bg-[var(--secondary-hover)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer border border-[var(--border)]"
            title="Step Forward 10 min"
          >
            <FastForward className="w-4 h-4" />
          </button>
        </div>
      </div>
    </PageTransition>
  );
};

export default SimulationReplayPage;
