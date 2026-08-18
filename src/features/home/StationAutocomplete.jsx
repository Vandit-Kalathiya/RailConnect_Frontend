import React, { useState, useRef, useEffect } from 'react';
import { STATIONS } from '../../data/mockData.js';
import { MapPin, Search, Building2, Train } from 'lucide-react';

export const StationAutocomplete = ({
  label,
  value,
  onChange,
  placeholder = 'Search station or city...',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredStations = STATIONS.filter((s) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q) ||
      (s.state && s.state.toLowerCase().includes(q))
    );
  });

  const handleSelect = (station) => {
    onChange(station);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
          {label}
        </label>
      )}

      {/* Main Interactive Station Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 hover:border-slate-300 rounded-2xl p-3 sm:p-3.5 text-left transition-all flex items-center justify-between group cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Train className="w-5 h-5" />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 leading-none truncate">
                {value ? value.city : 'Select Station'}
              </span>
              {value && (
                <span className="px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[11px] font-mono font-bold">
                  {value.code}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {value ? value.name : placeholder}
            </p>
          </div>
        </div>
      </button>

      {/* Autocomplete Search Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white border border-slate-200 rounded-2xl shadow-2xl p-3 animate-fade-in">
          <div className="relative mb-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Type city or station code (e.g. ADI, Mumbai)..."
              className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 outline-none focus:border-blue-600 focus:bg-white transition-all"
            />
          </div>

          <div className="max-h-60 overflow-y-auto space-y-1">
            {filteredStations.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No matching stations found
              </div>
            ) : (
              filteredStations.map((station) => (
                <button
                  key={station.code}
                  type="button"
                  onClick={() => handleSelect(station)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                    value?.code === station.code
                      ? 'bg-blue-50 text-blue-700 font-bold'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900">{station.city}</span>
                        <span className="text-[10px] text-slate-500 font-mono">({station.code})</span>
                      </div>
                      <span className="text-[11px] text-slate-400 truncate block">
                        {station.name}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium shrink-0 ml-2">
                    {station.state}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
