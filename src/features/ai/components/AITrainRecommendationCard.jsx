import React, { useState } from 'react';
import { useBooking } from '../../../context/BookingContext.jsx';
import { StatusBadge } from '../../../components/ui/Badge.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { 
  Clock, 
  ArrowRight, 
  Sparkles, 
  Utensils, 
  Zap, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Train 
} from 'lucide-react';

export const AITrainRecommendationCard = ({ train }) => {
  const { selectTrainForBooking } = useBooking();
  const [selectedClass, setSelectedClass] = useState(
    train.classes?.[0]?.travelClass || '3A'
  );

  const activeClass = train.classes?.find((c) => c.travelClass === selectedClass) || train.classes?.[0] || {};

  const handleBookTrain = () => {
    selectTrainForBooking(train, selectedClass);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3.5 my-2 transition-colors">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 px-2 py-0.5 rounded-lg">
            {train.trainNumber}
          </span>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{train.trainName}</h4>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {train.type?.replace('_', ' ')}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <Zap className="w-3.5 h-3.5" />
          <span>{train.onTimeRating || 94}% On-Time</span>
        </div>
      </div>

      {/* Timings & Stations */}
      <div className="grid grid-cols-12 gap-2 items-center bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
        <div className="col-span-4">
          <span className="text-lg font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
            {train.departureTime}
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
            {train.fromStation?.city || 'Origin'} ({train.fromStation?.code})
          </span>
        </div>

        <div className="col-span-4 flex flex-col items-center justify-center">
          <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 mb-0.5 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {train.duration}
          </span>
          <div className="w-full h-[2px] bg-slate-200 dark:bg-slate-700 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400"></div>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Direct Route</span>
        </div>

        <div className="col-span-4 text-right">
          <span className="text-lg font-mono font-extrabold text-slate-900 dark:text-white block leading-tight">
            {train.arrivalTime}
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
            {train.toStation?.city || 'Destination'} ({train.toStation?.code})
          </span>
        </div>
      </div>

      {/* Class Selector Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {train.classes?.map((cls) => {
          const isSelected = selectedClass === cls.travelClass;
          return (
            <button
              key={cls.travelClass}
              type="button"
              onClick={() => setSelectedClass(cls.travelClass)}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-500 shadow-2xs ring-1 ring-blue-500/30'
                  : 'bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-900 dark:text-white">{cls.travelClass}</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">₹{cls.fare}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px]">
                <span className={cls.status === 'AVAILABLE' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-amber-600 dark:text-amber-400 font-semibold'}>
                  {cls.status === 'AVAILABLE' ? `${cls.availableSeats} Left` : cls.status}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Confirmation Probability & Book CTA */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-slate-600 dark:text-slate-400">
            ML Confirmation:{' '}
            <strong className="text-slate-900 dark:text-white font-mono font-bold">
              {activeClass.confirmationProbability || 98}% (High)
            </strong>
          </span>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleBookTrain}
          rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
          className="shadow-xs"
        >
          Book {selectedClass} • ₹{activeClass.fare || 850}
        </Button>
      </div>
    </div>
  );
};
