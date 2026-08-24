import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DelayRiskBadge } from '../../components/ai/DelayRiskBadge.jsx';
import { 
  Clock, 
  ArrowRight, 
  Sparkles, 
  Utensils, 
  Zap, 
  Info, 
  CheckCircle2, 
  AlertTriangle,
  Scale
} from 'lucide-react';

export const TrainCard = ({
  train,
  onOpenDetails,
  onToggleCompare,
  isComparing = false
}) => {
  const { selectTrainForBooking } = useBooking();
  const [selectedClassCode, setSelectedClassCode] = useState(
    train.classes && train.classes.length > 0 ? train.classes[0].travelClass : '3A'
  );

  const activeClassInfo = train.classes?.find((c) => c.travelClass === selectedClassCode) || train.classes?.[0] || {};

  const handleBookNow = (clsCode) => {
    selectTrainForBooking(train, clsCode);
  };

  const isConfirmed = activeClassInfo.status === 'AVAILABLE';
  const isRAC = activeClassInfo.status === 'RAC';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 space-y-5">
      {/* Top Header: Train Info & Tags */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
              {train.trainNumber}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {train.trainName}
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 uppercase tracking-wide">
              {train.type?.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
            <span>Runs on: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{train.runningDays?.join(', ')}</strong></span>
            <span>•</span>
            <DelayRiskBadge
              risk={train.delayRisk || (train.onTimeRating < 80 ? 'HIGH' : train.onTimeRating < 90 ? 'MEDIUM' : 'LOW')}
              estimatedDelayMinutes={train.estimatedDelayMinutes || (train.onTimeRating < 80 ? 25 : train.onTimeRating < 90 ? 10 : 0)}
              onTimeProbability={train.onTimeRating ? train.onTimeRating / 100 : 0.95}
              showProbability={false}
            />
            {train.pantryAvailable && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Utensils className="w-3 h-3 text-amber-500" /> Pantry / Catering
                </span>
              </>
            )}
          </div>
        </div>

        {/* Compare & Route Details Trigger */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleCompare(train)}
            className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              isComparing
                ? 'bg-blue-600 dark:bg-blue-500 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Compare Train"
          >
            <Scale className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isComparing ? 'Comparing' : 'Compare'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDetails(train)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Schedule</span>
          </button>
        </div>
      </div>

      {/* Route & Timings Bar */}
      <div className="grid grid-cols-12 gap-2 sm:gap-4 items-center bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
        {/* Origin */}
        <div className="col-span-4">
          <span className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
            {train.departureTime}
          </span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block truncate">
            {train.fromStation.city} ({train.fromStation.code})
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block truncate">
            {train.fromStation.name}
          </span>
        </div>

        {/* Duration Track */}
        <div className="col-span-4 flex flex-col items-center justify-center px-1">
          <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
            <Clock className="w-3 h-3 text-blue-600 dark:text-blue-400" /> {train.duration}
          </span>
          <div className="w-full flex items-center justify-center relative">
            <div className="h-[2px] w-full bg-slate-300 dark:bg-slate-700 rounded-full"></div>
            <div className="absolute w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-400 border-2 border-white dark:border-slate-800 shadow-xs"></div>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium">
            {train.stops?.length || 5} Halts • {train.distanceKm || 493} km
          </span>
        </div>

        {/* Destination */}
        <div className="col-span-4 text-right">
          <span className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
            {train.arrivalTime}
          </span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block truncate">
            {train.toStation.city} ({train.toStation.code})
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block truncate">
            {train.toStation.name}
          </span>
        </div>
      </div>

      {/* Class Availability Selection Grid */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {train.classes?.map((cls) => {
            const isSelected = selectedClassCode === cls.travelClass;
            const hasSeats = cls.status === 'AVAILABLE' || cls.status === 'RAC';

            return (
              <div
                key={cls.travelClass}
                onClick={() => setSelectedClassCode(cls.travelClass)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-50/70 dark:bg-blue-950/70 border-blue-500 shadow-sm ring-1 ring-blue-500/20'
                    : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                    {cls.travelClass}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                    ₹{cls.fare}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <StatusBadge status={cls.status} />
                  {cls.status === 'AVAILABLE' && (
                    <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {cls.availableSeats} Left
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Class Action & ML Confirmation Probability */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {/* ML Intelligence Indicator */}
          <div className="flex items-center gap-2 text-xs">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-slate-600 dark:text-slate-400">
              Confirmation Probability:{' '}
              <strong className="text-slate-900 dark:text-white font-mono font-bold">
                {activeClassInfo.confirmationProbability || 98}% (High Chance)
              </strong>
            </span>
          </div>

          {/* Book / Select Seat CTA */}
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="md"
              onClick={() => handleBookNow(selectedClassCode)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Select Seat ({selectedClassCode}) • ₹{activeClassInfo.fare || 850}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
