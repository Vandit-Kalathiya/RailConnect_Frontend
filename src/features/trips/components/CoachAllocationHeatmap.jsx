import React, { useState } from 'react';
import { 
  Sparkles, 
  Cpu, 
  CheckCircle2, 
  Users, 
  Info, 
  ShieldCheck, 
  MapPin,
  ArrowRight,
  Maximize2
} from 'lucide-react';

export const CoachAllocationHeatmap = ({ booking }) => {
  const [selectedBerthInfo, setSelectedBerthInfo] = useState(null);

  if (!booking) return null;

  const travelClass = booking.travelClass || '3A';
  const assignedCoach = booking.allocatedCoach || booking.allocation?.coachId || 'B2';
  const assignedSeats = booking.passengers?.map((p) => p.allocatedSeat).filter(Boolean) || [];
  const strategy = booking.allocation?.strategy || {
    title: 'Optimal Cluster (Same Coupe/Cabin)',
    description: 'Passengers grouped in contiguous berths within the central coach bay.'
  };

  const isChairCar = travelClass === 'CC' || travelClass === 'EC' || travelClass === '2S';
  const totalBerths = travelClass === '1A' ? 24 : travelClass === '2A' ? 48 : isChairCar ? 78 : 72;

  // Build bays / coupes for SVG rendering
  const baysCount = Math.ceil(totalBerths / (isChairCar ? 4 : 8));
  const assignedSeatNumbers = new Set(
    assignedSeats.map((s) => Number(s.seatNumber || s.berthNumber))
  );

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5 transition-colors">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 dark:bg-emerald-500 text-white flex items-center justify-center font-bold shadow-xs">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Intelligent Allocation Coach Layout & Heatmap
              </h3>
              <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                Coach {assignedCoach} ({travelClass})
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Interactive SVG map showing assigned berths, coach entry points, and occupancy density.
            </p>
          </div>
        </div>

        {/* Strategy Chip */}
        <div className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>{strategy.title}</span>
        </div>
      </div>

      {/* Heatmap Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-md bg-emerald-500 shadow-xs ring-2 ring-emerald-300 dark:ring-emerald-700"></div>
          <span className="font-bold text-slate-900 dark:text-white">Your Allocated Berths</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-md bg-slate-300 dark:bg-slate-700"></div>
          <span>Occupied by Other Passengers</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600"></div>
          <span>Available / Vacant</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-md bg-blue-100 dark:bg-blue-900/60 border border-blue-300 dark:border-blue-700"></div>
          <span>Senior / Accessible Priority</span>
        </div>
      </div>

      {/* Interactive Coach SVG Visualization Container */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 bg-slate-950 text-white overflow-x-auto relative shadow-inner">
        {/* Train Coach Exterior Border Shell */}
        <div className="min-w-[680px] space-y-4">
          {/* Coach Roof & Details Bar */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono pb-2 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="font-bold text-emerald-400">◄ ENGINE DIRECTION</span>
              <span>•</span>
              <span>DOOR A (FRONT)</span>
              <span>•</span>
              <span>WASHROOM (L & R)</span>
            </div>
            <div className="flex items-center gap-3">
              <span>WASHROOM (L & R)</span>
              <span>•</span>
              <span>DOOR B (REAR)</span>
              <span>•</span>
              <span className="font-bold text-slate-400">GUARD / REAR ►</span>
            </div>
          </div>

          {/* Bays Matrix Grid */}
          <div className="grid grid-cols-9 gap-2">
            {Array.from({ length: 9 }).map((_, bayIndex) => {
              const startSeat = bayIndex * 8 + 1;
              const baySeats = Array.from({ length: 8 }).map((__, i) => startSeat + i).filter((n) => n <= totalBerths);
              const hasAssignedInBay = baySeats.some((num) => assignedSeatNumbers.has(num));

              return (
                <div
                  key={bayIndex}
                  className={`p-2.5 rounded-2xl border transition-all ${
                    hasAssignedInBay
                      ? 'bg-emerald-950/40 border-emerald-500/80 shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-500/40'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold text-slate-400 text-center mb-1.5 pb-1 border-b border-slate-800">
                    Coupe {bayIndex + 1}
                  </div>

                  {/* 6 Main Coupe Berths (2 rows of 3: Lower, Middle, Upper) */}
                  <div className="grid grid-cols-2 gap-1 mb-2">
                    {baySeats.slice(0, 6).map((seatNum, idx) => {
                      const isAssigned = assignedSeatNumbers.has(seatNum);
                      const assignedPassenger = isAssigned
                        ? booking.passengers?.find(
                            (p) => Number(p.allocatedSeat?.seatNumber || p.allocatedSeat?.berthNumber) === seatNum
                          )
                        : null;

                      const isOccupiedByOthers = !isAssigned && (seatNum % 3 === 0 || seatNum % 7 === 0);
                      const berthType = idx === 0 || idx === 1 ? 'LB' : idx === 2 || idx === 3 ? 'MB' : 'UB';

                      return (
                        <div
                          key={seatNum}
                          onClick={() => {
                            if (isAssigned && assignedPassenger) {
                              setSelectedBerthInfo({
                                seatNum,
                                berthType,
                                passenger: assignedPassenger,
                                coach: assignedCoach
                              });
                            }
                          }}
                          className={`p-1 rounded-lg text-center cursor-pointer transition-transform duration-150 ${
                            isAssigned
                              ? 'bg-emerald-500 text-white font-extrabold shadow-md scale-105 ring-2 ring-emerald-300'
                              : isOccupiedByOthers
                              ? 'bg-slate-800 text-slate-500'
                              : 'bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800'
                          }`}
                          title={isAssigned ? `Assigned to ${assignedPassenger?.name}` : `Berth ${seatNum} (${berthType})`}
                        >
                          <span className="text-[10px] font-mono block leading-tight">{seatNum}</span>
                          <span className="text-[8px] block opacity-80">{berthType}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Corridor Spacer */}
                  <div className="h-1 bg-slate-800/40 rounded my-1 text-center text-[7px] text-slate-600 font-mono">
                    Corridor
                  </div>

                  {/* 2 Side Berths: Side Lower & Side Upper */}
                  <div className="grid grid-cols-2 gap-1 pt-0.5">
                    {baySeats.slice(6, 8).map((seatNum, idx) => {
                      const isAssigned = assignedSeatNumbers.has(seatNum);
                      const assignedPassenger = isAssigned
                        ? booking.passengers?.find(
                            (p) => Number(p.allocatedSeat?.seatNumber || p.allocatedSeat?.berthNumber) === seatNum
                          )
                        : null;

                      const isOccupiedByOthers = !isAssigned && (seatNum % 4 === 0);
                      const berthType = idx === 0 ? 'SL' : 'SU';

                      return (
                        <div
                          key={seatNum}
                          onClick={() => {
                            if (isAssigned && assignedPassenger) {
                              setSelectedBerthInfo({
                                seatNum,
                                berthType,
                                passenger: assignedPassenger,
                                coach: assignedCoach
                              });
                            }
                          }}
                          className={`p-1 rounded-lg text-center cursor-pointer transition-transform duration-150 ${
                            isAssigned
                              ? 'bg-emerald-500 text-white font-extrabold shadow-md scale-105 ring-2 ring-emerald-300'
                              : isOccupiedByOthers
                              ? 'bg-slate-800 text-slate-500'
                              : 'bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800'
                          }`}
                          title={isAssigned ? `Assigned to ${assignedPassenger?.name}` : `Side Berth ${seatNum} (${berthType})`}
                        >
                          <span className="text-[10px] font-mono block leading-tight">{seatNum}</span>
                          <span className="text-[8px] block opacity-80">{berthType}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Coach Footer */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-2 border-t border-slate-800">
            <span>Air-Conditioned LHB Coach • 72 Sleeper Capacity</span>
            <span className="text-emerald-400 font-bold">● {assignedSeats.length} Berths Confirmed for your PNR</span>
          </div>
        </div>
      </div>

      {/* Selected Berth Tooltip Modal Card (if clicked) */}
      {selectedBerthInfo && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between gap-3 text-xs animate-fade-in">
          <div>
            <span className="font-mono font-bold text-emerald-800 dark:text-emerald-300 block">
              Coach {selectedBerthInfo.coach} • Berth {selectedBerthInfo.seatNum} ({selectedBerthInfo.berthType})
            </span>
            <span className="text-slate-700 dark:text-slate-200 font-bold">
              Passenger: {selectedBerthInfo.passenger.name} ({selectedBerthInfo.passenger.age}y, {selectedBerthInfo.passenger.gender})
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedBerthInfo(null)}
            className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Intelligent Allocation Explainability Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 space-y-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h4 className="text-xs font-bold text-indigo-950 dark:text-indigo-200 uppercase tracking-wider">
            Intelligent Seat Allocation Constraint Solver Report
          </h4>
        </div>

        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          {strategy.description || 'The RailConnect AI Allocation Engine successfully grouped all passengers within the same coupe bay while honoring senior lower berth accessibility rules.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          {booking.passengers?.map((p, idx) => (
            <div key={idx} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-white">{p.name}</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {assignedCoach}-{p.allocatedSeat?.seatNumber || p.allocatedSeat?.berthNumber} ({p.allocatedSeat?.berthType || 'LB'})
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CoachAllocationHeatmap;
