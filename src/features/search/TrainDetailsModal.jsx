import React from 'react';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { Train, Clock, MapPin, CheckCircle2, Utensils, Zap, ArrowRight } from 'lucide-react';

export const TrainDetailsModal = ({
  train,
  isOpen,
  onClose,
  onSelectBooking
}) => {
  if (!train) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${train.trainName} (${train.trainNumber})`}
      subtitle={`Complete timetable, route stops, and amenities`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Train Overview Banner */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Train className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-slate-900 block">
                {train.type?.replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-500">
                Runs on: {train.runningDays?.join(', ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> {train.onTimeRating}% On-Time Rating
            </span>
          </div>
        </div>

        {/* Timetable Schedule Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Route Schedule & Intermediate Halts
          </h4>

          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3">#</th>
                  <th className="p-3">Station</th>
                  <th className="p-3">Arr / Dep</th>
                  <th className="p-3">Halt</th>
                  <th className="p-3">Distance</th>
                  <th className="p-3 text-right">Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {train.stops?.map((stop, idx) => (
                  <tr key={stop.stationCode} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-mono font-bold text-slate-500">{idx + 1}</td>
                    <td className="p-3">
                      <span className="font-bold text-slate-900 block">{stop.stationName}</span>
                      <span className="font-mono text-[10px] text-slate-500">{stop.stationCode}</span>
                    </td>
                    <td className="p-3 font-mono">
                      {stop.arrivalTime} - {stop.departureTime}
                    </td>
                    <td className="p-3 text-slate-600">{stop.haltMinutes} mins</td>
                    <td className="p-3 font-mono text-slate-600">{stop.distanceKm} km</td>
                    <td className="p-3 text-right font-mono font-bold text-blue-600">
                      PF {stop.platform || '1'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fare & Booking Actions Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div>
            <span className="text-xs text-slate-500 block">Starting from</span>
            <span className="text-base font-mono font-extrabold text-slate-900">
              ₹{train.classes?.[0]?.fare || 850}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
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
          </div>
        </div>
      </div>
    </Modal>
  );
};
