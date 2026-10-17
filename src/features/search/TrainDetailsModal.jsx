import { useCallback } from 'react';
import { useAsyncResource } from '../../hooks/useAsyncResource.js';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DelayRiskBadge } from '../../components/ai/DelayRiskBadge.jsx';
import { aiService } from '../../services/api/ai.service.js';
import { Train, Zap, ArrowRight, Sparkles } from "lucide-react";

import { isTrainDeparted } from '../../utils/validation/validators.js';

export const TrainDetailsModal = ({
  train,
  isOpen,
  onClose,
  onSelectBooking,
  travelDate = null
}) => {
  const load = useCallback(async () => {
    const response = await aiService.predictDelay({ trainNumber: train?.trainNumber, origin: train?.fromStation?.code || train?.origin, destination: train?.toStation?.code || train?.destination });
    return response?.data || response;
  }, [train]);
  const { data: delayPrediction } = useAsyncResource(load, { enabled: Boolean(isOpen && train?.trainNumber) });

  if (!train) return null;

  const departed = train.departed === true || isTrainDeparted(train.departureTime, travelDate || train.travelDate);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${train.trainName} (${train.trainNumber})`}
      subtitle="Complete timetable, route stops, live punctuality and amenities"
      size="lg"
    >
      <div className="space-y-6">
        {/* Train Overview Banner */}
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/70 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold">
              <Train className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                {train.type?.replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Runs on: {train.runningDays?.join(', ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Real-time Delay Risk Badge */}
            {delayPrediction ? (
              <DelayRiskBadge
                risk={delayPrediction.delayRisk}
                estimatedDelayMinutes={delayPrediction.estimatedDelayMinutes}
                onTimeProbability={delayPrediction.onTimeProbability}
                showProbability={true}
              />
            ) : (
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-900 px-2.5 py-1 rounded-full flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> {train.onTimeRating}% On-Time Rating
              </span>
            )}
          </div>
        </div>

        {/* AI Punctuality & Delay Analysis Note if available */}
        {delayPrediction?.explanation && (
          <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900 flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>ML Punctuality Forecast:</strong> {delayPrediction.explanation}
            </p>
          </div>
        )}

        {/* Timetable Schedule Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Route Schedule & Intermediate Halts
          </h4>

          <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                  <th className="p-3">#</th>
                  <th className="p-3">Station</th>
                  <th className="p-3">Arr / Dep</th>
                  <th className="p-3">Halt</th>
                  <th className="p-3">Distance</th>
                  <th className="p-3 text-right">Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                {train.stops?.map((stop, idx) => (
                  <tr key={stop.stationCode} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-slate-500 dark:text-slate-400">{idx + 1}</td>
                    <td className="p-3">
                      <span className="font-bold text-slate-900 dark:text-white block">{stop.stationName}</span>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{stop.stationCode}</span>
                    </td>
                    <td className="p-3 font-mono">
                      {stop.arrivalTime} - {stop.departureTime}
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{stop.haltMinutes} mins</td>
                    <td className="p-3 font-mono text-slate-600 dark:text-slate-400">{stop.distanceKm} km</td>
                    <td className="p-3 text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                      PF {stop.platform || '1'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fare & Booking Actions Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">Starting from</span>
            <span className="text-base font-mono font-extrabold text-slate-900 dark:text-white">
              ₹{train.classes?.[0]?.fare || 850}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
            {departed ? (
              <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                Train Departed
              </span>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onClose();
                  onSelectBooking(train);
                }}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Book Train
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default TrainDetailsModal;
