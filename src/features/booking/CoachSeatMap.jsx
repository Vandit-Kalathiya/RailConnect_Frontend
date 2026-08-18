import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { BOOKING_STEPS } from '../../constants/index.js';
import { 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  RotateCcw,
  Users
} from 'lucide-react';

export const CoachSeatMap = () => {
  const {
    selectedTrain,
    selectedClass,
    selectedCoach,
    setSelectedCoach,
    selectedSeats,
    toggleSeatSelection,
    autoSelectAdjacentBerths,
    passengers,
    setCurrentStep
  } = useBooking();

  const coaches = selectedTrain?.coaches?.filter((c) => c.travelClass === selectedClass) || selectedTrain?.coaches || [];
  const activeCoach = coaches.find((c) => c.coachId === selectedCoach) || coaches[0] || { seats: [] };
  const seats = activeCoach.seats || [];

  const requiredSeatsCount = passengers.length || 1;
  const isSelectionComplete = selectedSeats.length === requiredSeatsCount;

  return (
    <div className="space-y-6">
      {/* Top Banner: Auto-Adjacent Recommendation */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-3xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Smart Coach & Berth Selector (Train {selectedTrain?.trainNumber})
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            Please pick <strong className="text-blue-700 font-bold">{requiredSeatsCount} berth(s)</strong> for your passengers in coach{' '}
            <strong className="text-slate-900 font-mono">{activeCoach.coachId}</strong>
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={autoSelectAdjacentBerths}
          leftIcon={<Users className="w-3.5 h-3.5 text-blue-600" />}
          className="border-blue-200 text-blue-700 hover:bg-blue-50 font-bold"
        >
          Auto-Assign Adjacent Berths
        </Button>
      </div>

      {/* Coach Selector Pills */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3 text-xs">
          <span className="font-bold text-slate-700 uppercase tracking-wider">
            Available {selectedClass} Coaches
          </span>
          <span className="text-slate-500">
            Selected: <strong className="text-blue-600 font-bold">{selectedSeats.length} / {requiredSeatsCount}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {coaches.map((coach) => {
            const isSelected = coach.coachId === activeCoach.coachId;
            const availableSeatsCount = (coach.seats || []).filter((s) => s.isAvailable).length;

            return (
              <button
                key={coach.coachId}
                type="button"
                onClick={() => setSelectedCoach(coach.coachId)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center min-w-[80px] ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 ring-2 ring-blue-600/30'
                    : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <span>Coach {coach.coachId}</span>
                <span className={`text-[10px] ${isSelected ? 'text-blue-100' : 'text-emerald-600'}`}>
                  {availableSeatsCount} Open
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Berth Legend */}
      <div className="flex flex-wrap items-center gap-4 bg-white border border-slate-200 p-3.5 rounded-2xl text-xs shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-slate-100 border border-slate-300" />
          <span className="text-slate-600">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-600 border border-blue-600 flex items-center justify-center text-[10px] text-white font-bold">✓</div>
          <span className="text-slate-900 font-bold">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-slate-300/80 border border-slate-300 opacity-60" />
          <span className="text-slate-400">Booked / Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-amber-50 border border-amber-300 text-amber-800" />
          <span className="text-amber-800 font-medium">Senior Preferred</span>
        </div>
      </div>

      {/* Coach Layout Schematic Container */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs overflow-x-auto">
        <div className="text-center text-xs font-mono font-bold text-slate-500 mb-6 pb-3 border-b border-slate-100">
          ◄ DIRECTION OF ENGINE • COACH {activeCoach.coachId} ({selectedClass}) • CABIN AISLE ►
        </div>

        {/* Schematic Grid of Berths */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 min-w-[500px]">
          {seats.map((seat) => {
            const isSelected = selectedSeats.some(
              (s) => s.coach === activeCoach.coachId && s.seatNumber === seat.seatNumber
            );

            return (
              <button
                key={seat.seatNumber}
                type="button"
                disabled={!seat.isAvailable}
                onClick={() => toggleSeatSelection(activeCoach.coachId, seat.seatNumber, seat.berthType)}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-between min-h-[64px] cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/25 scale-105 z-10'
                    : seat.isAvailable
                    ? seat.isSeniorPreferred
                      ? 'bg-amber-50/60 hover:bg-amber-100/70 border-amber-200 text-slate-800'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                    : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-50'
                }`}
              >
                <span className="font-mono text-xs font-extrabold">{seat.seatNumber}</span>
                <span className={`text-[9px] font-bold uppercase tracking-wider ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                  {seat.berthType?.replace('_', ' ')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div>
          <span className="text-xs text-slate-500 block">Selected Berths:</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            {selectedSeats.length === 0 ? (
              <span className="text-xs text-slate-400 font-medium">None selected yet</span>
            ) : (
              selectedSeats.map((s, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-700 font-mono text-xs font-bold"
                >
                  {s.coach}-{s.seatNumber} ({s.berthType?.substring(0, 2)})
                </span>
              ))
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="md"
            onClick={() => setCurrentStep(BOOKING_STEPS.SEARCH)}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Change Train
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => setCurrentStep(BOOKING_STEPS.PASSENGER_DETAILS)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Proceed to Passenger Details
          </Button>
        </div>
      </div>
    </div>
  );
};
