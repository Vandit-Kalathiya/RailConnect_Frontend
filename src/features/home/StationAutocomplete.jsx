import React, { useState, useRef, useEffect } from 'react';
import { STATIONS } from '../../data/mockData.js';
import { trainService } from '../../services/api/train.service.js';
import { MapPin, Search, Building2, Train, X, ChevronDown, Check, Sparkles } from 'lucide-react';

export const StationAutocomplete = ({
  label,
  value,
  onChange,
  placeholder = 'Search station or city (e.g. NDLS, Mumbai)...',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [stationsList, setStationsList] = useState(STATIONS);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const wrapperRef = useRef(null);
  const searchInputRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // Focus search input when popover opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // 300ms debounced live station lookup with fallback
  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = setTimeout(async () => {
      const q = searchTerm.trim().toLowerCase();
      if (!q) {
        setStationsList(STATIONS);
        return;
      }

      setIsLoading(true);
      try {
        const liveResults = await trainService.getStations(q);
        if (Array.isArray(liveResults) && liveResults.length > 0) {
          setStationsList(liveResults);
        } else {
          // Client-side fallback filter
          const filtered = STATIONS.filter(
            (s) =>
              s.name?.toLowerCase().includes(q) ||
              s.code?.toLowerCase().includes(q) ||
              s.city?.toLowerCase().includes(q) ||
              s.state?.toLowerCase().includes(q)
          );
          setStationsList(filtered);
        }
      } catch (err) {
        // Fallback filter
        const filtered = STATIONS.filter(
          (s) =>
            s.name?.toLowerCase().includes(q) ||
            s.code?.toLowerCase().includes(q) ||
            s.city?.toLowerCase().includes(q) ||
            s.state?.toLowerCase().includes(q)
        );
        setStationsList(filtered);
      } finally {
        setIsLoading(false);
        setSelectedIndex(0);
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [searchTerm]);

  const handleSelect = (station) => {
    onChange(station);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, stationsList.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + stationsList.length) % Math.max(1, stationsList.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (stationsList[selectedIndex]) {
        handleSelect(stationsList[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const isJunction = (station) => {
    const name = station?.name || '';
    return name.toLowerCase().includes('junction') || name.toLowerCase().includes('jn') || (station?.platforms && station.platforms >= 8);
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`} onKeyDown={handleKeyDown}>
      {label && (
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider select-none">
          {label}
        </label>
      )}

      {/* Main Interactive Station Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100/80 dark:hover:bg-slate-800 border rounded-2xl p-3 sm:p-3.5 text-left transition-all duration-200 flex items-center justify-between group cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
          isOpen
            ? 'border-blue-600 dark:border-blue-500 ring-2 ring-blue-500/20 shadow-md'
            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Train className="w-5 h-5" />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white leading-none truncate">
                {value ? value.city : 'Select Station'}
              </span>
              {value && (
                <span className="px-1.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/80 text-blue-800 dark:text-blue-200 text-[11px] font-mono font-bold">
                  {value.code}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 font-medium">
              {value ? value.name : placeholder}
            </p>
          </div>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
          }`}
        />
      </button>

      {/* Autocomplete Search Dropdown Popover */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-2xl p-2.5 animate-fade-in origin-top">
          {/* Search Box with Clear Button */}
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Type city name, station name or code (e.g. NDLS, Mumbai)..."
              className="w-full bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs border border-slate-200 dark:border-slate-700 rounded-xl pl-8 pr-8 py-2 outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-all font-medium"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Station List */}
          <div className="max-h-64 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
            {isLoading ? (
              <div className="text-center py-6 text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-2">
                <div className="w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span>Searching IR network stations...</span>
              </div>
            ) : stationsList.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400 dark:text-slate-500">
                No matching stations found for "{searchTerm}"
              </div>
            ) : (
              stationsList.map((station, idx) => {
                const isSelected = value?.code === station.code;
                const isFocused = selectedIndex === idx;
                const isJn = isJunction(station);

                return (
                  <button
                    key={station.code || idx}
                    type="button"
                    onClick={() => handleSelect(station)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-all duration-150 cursor-pointer select-none ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800'
                        : isFocused
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <Building2 className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                      <div className="truncate">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900 dark:text-white">{station.city || station.name}</span>
                          <span className="text-[11px] text-blue-600 dark:text-blue-400 font-mono font-bold bg-blue-50 dark:bg-blue-950 px-1 rounded">
                            {station.code}
                          </span>
                          {isJn && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                              Junction
                            </span>
                          )}
                          {station.zone && (
                            <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                              {station.zone}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate block font-normal mt-0.5">
                          {station.name} {station.platforms ? `• ${station.platforms} Platforms` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                        {station.state}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StationAutocomplete;
