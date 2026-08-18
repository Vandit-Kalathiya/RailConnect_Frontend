import React from 'react';
import { Calendar, Users, Train } from 'lucide-react';

export const JourneySummaryCard = ({
  selectedTrain,
  selectedClass,
  selectedCoach,
  selectedSeats,
  passengers,
  searchParams
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-4">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
              {selectedTrain?.trainNumber}
            </span>
            <h3 className="text-base font-bold text-slate-900">
              {selectedTrain?.trainName}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Class: <strong className="text-blue-600 font-bold">{selectedClass}</strong> • Quota: <strong className="text-slate-700">{searchParams.quota}</strong>
          </p>
        </div>

        <span className="text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full">
          {searchParams.journeyDate}
        </span>
      </div>

      {/* Route Stops Grid */}
      <div className="grid grid-cols-3 gap-2 py-2 items-center text-center">
        <div className="text-left">
          <span className="text-lg sm:text-xl font-mono font-extrabold text-slate-900 block">
            {selectedTrain?.departureTime}
          </span>
          <span className="text-xs font-bold text-slate-800 block truncate">
            {selectedTrain?.fromStation.city} ({selectedTrain?.fromStation.code})
          </span>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-xs font-mono font-bold text-blue-600 mb-1">{selectedTrain?.duration}</span>
          <div className="w-full h-[2px] bg-slate-200 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-600"></div>
          </div>
          <span className="text-[10px] text-slate-400 mt-1">Direct Express</span>
        </div>

        <div className="text-right">
          <span className="text-lg sm:text-xl font-mono font-extrabold text-slate-900 block">
            {selectedTrain?.arrivalTime}
          </span>
          <span className="text-xs font-bold text-slate-800 block truncate">
            {selectedTrain?.toStation.city} ({selectedTrain?.toStation.code})
          </span>
        </div>
      </div>

      {/* Passengers and Berths Preview */}
      <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-500" />
          <span className="text-slate-700 font-semibold">
            {passengers.length} Passenger{passengers.length > 1 ? 's' : ''}:
          </span>
          <span className="text-slate-900 font-bold">
            {passengers.map((p) => p.name || 'Passenger').join(', ')}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-500">Coach & Seats:</span>
          <span className="font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-blue-700">
            {selectedCoach || 'B2'} - {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Auto-Assigned'}
          </span>
        </div>
      </div>
    </div>
  );
};
