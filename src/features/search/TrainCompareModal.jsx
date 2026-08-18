import React from 'react';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { Clock, Zap, ArrowRight, X } from 'lucide-react';

export const TrainCompareModal = ({
  trains = [],
  isOpen,
  onClose,
  onRemoveTrain,
  onSelectBooking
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
              className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between space-y-4 relative"
            >
              <button
                onClick={() => onRemoveTrain(train.id)}
                className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                title="Remove from comparison"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-2">
                <span className="font-mono text-xs font-bold bg-white text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                  {train.trainNumber}
                </span>
                <h4 className="text-sm font-bold text-slate-900 pr-6">
                  {train.trainName}
                </h4>
                <p className="text-xs text-blue-600 font-semibold">
                  {train.type?.replace('_', ' ')}
                </p>
              </div>

              {/* Specs */}
              <div className="space-y-2 text-xs divide-y divide-slate-200/80 pt-2">
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Departure:</span>
                  <span className="font-mono font-bold text-slate-900">{train.departureTime}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Arrival:</span>
                  <span className="font-mono font-bold text-slate-900">{train.arrivalTime}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Duration:</span>
                  <span className="font-mono font-bold text-blue-600">{train.duration}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Punctuality:</span>
                  <span className="font-bold text-emerald-600">{train.onTimeRating}%</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Starting Fare:</span>
                  <span className="font-mono font-extrabold text-slate-900">
                    ₹{train.classes?.[0]?.fare || 850}
                  </span>
                </div>
              </div>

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
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close Comparison
          </Button>
        </div>
      </div>
    </Modal>
  );
};
