import React from 'react';
import { TRAIN_CLASSES, TRAIN_TYPES } from '../../constants/index.js';
import { Button } from '../../components/ui/Button.jsx';
import { RotateCcw, SlidersHorizontal, Sun, Sunrise, Sunset, Moon } from 'lucide-react';

export const SearchFilters = ({
  filters,
  onChange,
  onReset,
  totalResultsCount = 0
}) => {
  const timeSlots = [
    { id: 'EARLY_MORNING', label: 'Early Morning', time: '00:00 - 06:00', icon: <Sunrise className="w-4 h-4" /> },
    { id: 'MORNING', label: 'Morning', time: '06:00 - 12:00', icon: <Sun className="w-4 h-4" /> },
    { id: 'AFTERNOON', label: 'Afternoon', time: '12:00 - 18:00', icon: <Sunset className="w-4 h-4" /> },
    { id: 'NIGHT', label: 'Night', time: '18:00 - 24:00', icon: <Moon className="w-4 h-4" /> }
  ];

  const handleClassToggle = (cls) => {
    const next = filters.classes.includes(cls)
      ? filters.classes.filter((c) => c !== cls)
      : [...filters.classes, cls];
    onChange({ ...filters, classes: next });
  };

  const handleTypeToggle = (type) => {
    const next = filters.types.includes(type)
      ? filters.types.filter((t) => t !== type)
      : [...filters.types, type];
    onChange({ ...filters, types: next });
  };

  const handleTimeToggle = (slotId) => {
    const next = filters.departureTimeSlots.includes(slotId)
      ? filters.departureTimeSlots.filter((s) => s !== slotId)
      : [...filters.departureTimeSlots, slotId];
    onChange({ ...filters, departureTimeSlots: next });
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-6 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Filters</h3>
        </div>
        <button
          onClick={onReset}
          className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Quick Toggles: Available Only & AC Only */}
      <div className="space-y-2.5">
        <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.availableOnly}
            onChange={(e) => onChange({ ...filters, availableOnly: e.target.checked })}
            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 dark:bg-slate-800"
          />
          <span>Confirmed Seats Only (CNF)</span>
        </label>

        <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.acOnly}
            onChange={(e) => onChange({ ...filters, acOnly: e.target.checked })}
            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 dark:bg-slate-800"
          />
          <span>AC Coaches Only</span>
        </label>
      </div>

      {/* Departure Time Slots */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          Departure Time
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {timeSlots.map((slot) => {
            const isSelected = filters.departureTimeSlots.includes(slot.id);
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => handleTimeToggle(slot.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-500 text-blue-700 dark:text-blue-300 font-bold'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  {slot.icon}
                  <span className="text-xs font-bold">{slot.label}</span>
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-mono">
                  {slot.time}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Travel Classes */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          Travel Class
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(TRAIN_CLASSES).map((cls) => {
            const isSelected = filters.classes.includes(cls);
            return (
              <button
                key={cls}
                type="button"
                onClick={() => handleClassToggle(cls)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 dark:bg-blue-500 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cls}
              </button>
            );
          })}
        </div>
      </div>

      {/* Train Type */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          Train Type
        </h4>
        <div className="space-y-1.5">
          {Object.entries(TRAIN_TYPES).map(([typeKey, typeVal]) => {
            const isSelected = filters.types.includes(typeKey);
            return (
              <label
                key={typeKey}
                className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleTypeToggle(typeKey)}
                    className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 dark:bg-slate-800"
                  />
                  <span>{typeVal.label}</span>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Max Price Slider */}
      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-900 dark:text-white uppercase tracking-wider">Max Fare</span>
          <span className="font-mono font-bold text-blue-600 dark:text-blue-400">₹{filters.maxPrice}</span>
        </div>
        <input
          type="range"
          min="300"
          max="4500"
          step="100"
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full accent-blue-600 cursor-pointer"
        />
      </div>
    </div>
  );
};
