import { useState, useRef, useEffect, useId } from 'react';
import { trainService } from '../../services/api/train.service.js';
import { Search, Building2, Train, X, ChevronDown, Check, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export const StationAutocomplete = ({
  label,
  value,
  onChange,
  placeholder = 'Search station or city (e.g. NDLS, Mumbai)...',
  className = ''
}) => {
  const inputId = useId();
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [allStations, setAllStations] = useState([]);
  const [stationsList, setStationsList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [catalogError, setCatalogError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const wrapperRef = useRef(null);
  const searchInputRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Load live stations catalog from backend on mount
  useEffect(() => {
    let isMounted = true;
    const fetchCatalog = async () => {
      setCatalogError(false);
      try {
        const res = await trainService.getStations();
        const list = Array.isArray(res) ? res : res?.data || [];
        if (isMounted && list.length > 0) {
          setAllStations(list);
          setStationsList(list);
        }
      } catch (err) {
        if (isMounted) setCatalogError(true);
        console.warn('Could not load station catalog from backend:', err);
      }
    };
    fetchCatalog();
    return () => {
      isMounted = false;
    };
  }, [retryCount]);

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
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // 300ms debounced live station lookup from backend API
  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    let cancelled = false;
    debounceTimerRef.current = setTimeout(async () => {
      const q = searchTerm.trim().toLowerCase();
      if (!q) {
        setStationsList(allStations);
        setIsLoading(false);
        setSelectedIndex(0);
        return;
      }

      setIsLoading(true);
      try {
        const liveResults = await trainService.getStations(q);
        if (cancelled) return;
        setCatalogError(false);
        const list = Array.isArray(liveResults) ? liveResults : liveResults?.data || [];
        if (list.length > 0) {
          setStationsList(list);
        } else {
          // In-memory filter on loaded stations
          const filtered = allStations.filter(
            (s) =>
              s.name?.toLowerCase().includes(q) ||
              s.code?.toLowerCase().includes(q) ||
              s.city?.toLowerCase().includes(q) ||
              s.state?.toLowerCase().includes(q)
          );
          setStationsList(filtered);
        }
      } catch {
        if (cancelled) return;
        setCatalogError(true);
        const filtered = allStations.filter(
          (s) =>
            s.name?.toLowerCase().includes(q) ||
            s.code?.toLowerCase().includes(q) ||
            s.city?.toLowerCase().includes(q) ||
            s.state?.toLowerCase().includes(q)
        );
        setStationsList(filtered);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          setSelectedIndex(0);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [searchTerm, allStations, retryCount]);

  const handleSelect = (station) => {
    onChange(station);
    setIsOpen(false);
    setSearchTerm('');
    triggerRef.current?.focus();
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
      if (!isLoading && stationsList[selectedIndex]) {
        handleSelect(stationsList[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const isJunction = (station) => {
    const name = station?.name || '';
    return name.toLowerCase().includes('junction') || name.toLowerCase().includes('jn') || (station?.platforms && station.platforms >= 8);
  };

  return (
    <div ref={wrapperRef} className={cn('relative', className)} onKeyDown={handleKeyDown}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-foreground mb-1.5 select-none tracking-tight">
          {label}
        </label>
      )}

      {/* Main Interactive Station Trigger Button */}
      <button
        type="button"
        ref={triggerRef}
        id={inputId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={isOpen ? `${inputId}-list` : undefined}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full bg-background hover:bg-muted/40 border rounded-2xl p-3 sm:p-3.5 text-left transition-all flex items-center justify-between group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isOpen
            ? 'border-primary ring-2 ring-primary/20 shadow-sm'
            : 'border-border hover:border-slate-300 dark:hover:border-slate-600'
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/70 text-primary border border-teal-200 dark:border-teal-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
            <Train className="w-5 h-5" />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm sm:text-base text-foreground leading-none truncate">
                {value ? (value.city || value.name) : 'Select Station'}
              </span>
              {value && value.code && (
                <span className="px-1.5 py-0.5 rounded-md bg-teal-100 dark:bg-teal-900/80 text-teal-800 dark:text-teal-200 text-[11px] font-mono font-bold">
                  {value.code}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground truncate mt-1 font-medium">
              {value ? value.name : placeholder}
            </p>
          </div>
        </div>

        <ChevronDown
          className={cn(
            'w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200',
            isOpen && 'rotate-180 text-primary'
          )}
        />
      </button>

      {/* Autocomplete Search Dropdown Popover */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-card/95 backdrop-blur-md border border-border rounded-2xl shadow-2xl p-2.5 animate-in fade-in-0 zoom-in-95 origin-top">
          {/* Search Box with Clear Button */}
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-3 pointer-events-none" />
            <input
              ref={searchInputRef}
              role="combobox"
              aria-label={`Search ${label || 'station'}`}
              aria-expanded={isOpen}
              aria-controls={`${inputId}-list`}
              aria-autocomplete="list"
              aria-activedescendant={!isLoading && stationsList[selectedIndex] ? `${inputId}-option-${selectedIndex}` : undefined}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Type city name, station name or code (e.g. NDLS, Mumbai)..."
              className="w-full bg-muted/50 text-foreground placeholder:text-muted-foreground text-xs border border-border rounded-xl pl-8 pr-8 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-medium"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Clear station search"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {catalogError && !isLoading && (
            <div role="status" className="p-3 text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 rounded-xl mb-2">
              Station lookup is temporarily unavailable.{' '}
              <button
                type="button"
                className="underline font-semibold cursor-pointer"
                onClick={() => setRetryCount((c) => c + 1)}
              >
                Try again
              </button>
            </div>
          )}

          {/* Station List */}
          <div
            id={`${inputId}-list`}
            role="listbox"
            aria-label="Stations"
            className="max-h-64 overflow-y-auto space-y-1"
          >
            {isLoading ? (
              <div className="text-center py-6 text-xs text-muted-foreground flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span>Searching railway stations...</span>
              </div>
            ) : stationsList.length === 0 ? (
              <div className="text-center py-6 text-xs text-muted-foreground">
                {catalogError
                  ? 'Please retry to load stations.'
                  : searchTerm
                  ? `No stations match "${searchTerm}".`
                  : 'Type a city or station code to search.'}
              </div>
            ) : (
              stationsList.map((station, idx) => {
                const isSelected = value?.code === station.code;
                const isFocused = selectedIndex === idx;
                const isJn = isJunction(station);

                return (
                  <button
                    key={station.code || station.id || idx}
                    id={`${inputId}-option-${idx}`}
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={-1}
                    type="button"
                    onClick={() => handleSelect(station)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={cn(
                      'w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-all cursor-pointer select-none',
                      isSelected
                        ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 font-bold border border-teal-200 dark:border-teal-800'
                        : isFocused
                        ? 'bg-muted text-foreground'
                        : 'hover:bg-muted/60 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <Building2
                        className={cn(
                          'w-4 h-4 shrink-0',
                          isSelected ? 'text-primary' : 'text-muted-foreground'
                        )}
                      />
                      <div className="truncate">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-foreground">
                            {station.city || station.name}
                          </span>
                          <span className="text-[11px] text-primary font-mono font-bold bg-teal-50 dark:bg-teal-950/80 px-1 rounded">
                            {station.code}
                          </span>
                          {isJn && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                              Junction
                            </span>
                          )}
                          {station.zone && (
                            <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-muted text-muted-foreground">
                              {station.zone}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-muted-foreground truncate block font-normal mt-0.5">
                          {station.name} {station.platforms ? `• ${station.platforms} Platforms` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      {station.state && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                          {station.state}
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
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
