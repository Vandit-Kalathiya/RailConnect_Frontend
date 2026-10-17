
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ArrowRight, X } from "lucide-react";
import { isTrainDeparted } from '../../utils/validation/validators.js';

export const TrainCompareModal = ({
  trains = [],
  isOpen,
  onClose,
  onRemoveTrain,
  onSelectBooking,
  travelDate = null
}) => {
  if (!trains || trains.length === 0) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Side-by-Side Train Comparison"
      subtitle="Compare travel duration, halts, on-time punctuality, and lowest fares"
      size="xl"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trains.map((train) => (
            <div
              key={train.id}
              className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-col justify-between space-y-4 relative"
            >
              <button
                onClick={() => onRemoveTrain(train.id)}
                className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                title="Remove from comparison"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-2">
                <span className="font-mono text-xs font-bold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  {train.trainNumber}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white pr-6">
                  {train.trainName}
                </h4>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
                  {train.type?.replace('_', ' ')}
                </p>
              </div>

              {/* Specs */}
              <div className="space-y-2 text-xs divide-y divide-slate-200/80 dark:divide-slate-700 pt-2">
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400">Departure:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{train.departureTime}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400">Arrival:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{train.arrivalTime}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400">Duration:</span>
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{train.duration}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400">Punctuality:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{train.onTimeRating}%</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400">Starting Fare:</span>
                  <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                    ₹{train.classes?.[0]?.fare || 850}
                  </span>
                </div>
              </div>

              {(() => {
                const departed = train.departed === true || isTrainDeparted(train.departureTime, travelDate || train.travelDate);
                if (departed) {
                  return (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full opacity-60 cursor-not-allowed text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-800"
                      disabled
                    >
                      Train Departed
                    </Button>
                  );
                }
                return (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      onClose();
                      onSelectBooking(train);
                    }}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Select Train
                  </Button>
                );
              })()}
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close Comparison
          </Button>
        </div>
      </div>
    </Modal>
  );
};
