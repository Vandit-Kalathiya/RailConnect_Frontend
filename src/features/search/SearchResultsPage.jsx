import { useAsyncResource } from '../../hooks/useAsyncResource.js';
import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';
import { useBooking } from '../../context/useBooking.js';
import { trainService } from '../../services/api/trainService.js';
import { SearchSummaryBar } from './SearchSummaryBar.jsx';
import { SearchFilters } from './SearchFilters.jsx';
import { TrainCard } from './TrainCard.jsx';
import { TrainDetailsModal } from './TrainDetailsModal.jsx';
import { TrainCompareModal } from './TrainCompareModal.jsx';
import { SkeletonLoader, EmptyState } from '../../components/ui/SkeletonLoader.jsx';
import { PageTransition, Stagger, StaggerItem } from '../../components/ui/Motion.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Drawer } from '../../components/ui/Modal.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { localDate } from '../home/journey.js';
import { isTrainDeparted } from '../../utils/validation/validators.js';
import {
  ArrowUpDown,
  Scale,
  Train,
  Clock,
  Zap,
  TrendingDown,
  ShieldCheck,
  Shield,
  AlertTriangle
} from 'lucide-react';

export const SearchResultsPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, isAdmin } = useAuth();
  const { searchParams, setSearchParams, selectTrainForBooking } = useBooking();
  const [sortBy, setSortBy] = useState('DEPARTURE_EARLIEST');

  // Check if current authenticated user has administrative privileges
  const isUserAdmin = Boolean(
    isAdmin ||
    (user && (
      (Array.isArray(user.roles) && (user.roles.includes('ROLE_ADMIN') || user.roles.includes('ROLE_OPERATOR'))) ||
      user.role === 'ADMIN'
    ))
  );

  // Dates
  const todayStr = localDate();
  const yesterdayStr = localDate(-1);
  const tomorrowStr = localDate(1);
  const activeJourneyDate = searchParams?.journeyDate || todayStr;
  const isViewingToday = activeJourneyDate === todayStr;
  const isViewingPast = activeJourneyDate < todayStr;
  const _isViewingFuture = activeJourneyDate > todayStr;

  // View & Scope Filters
  // User quick departure segment: 'ALL' | 'UPCOMING' | 'DEPARTED'
  const [departureViewFilter, setDepartureViewFilter] = useState('ALL');

  // Admin schedule scope: 'ALL' | 'TODAY' | 'UPCOMING' | 'PAST'
  const [adminScheduleScope, setAdminScheduleScope] = useState('ALL');
  // Admin status filter: 'ALL' | 'ON_TIME' | 'DEPARTED' | 'DELAYED'
  const [adminStatusFilter, setAdminStatusFilter] = useState('ALL');
  // Admin telemetry details toggle
  const [showAdminTelemetry, setShowAdminTelemetry] = useState(false);

  // Filters State
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    classes: [],
    types: [],
    departureTimeSlots: [],
    availableOnly: false,
    acOnly: false,
    maxPrice: 4500
  });

  // Modal states
  const [detailsTrain, setDetailsTrain] = useState(null);
  const [compareTrains, setCompareTrains] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const loadTrains = useCallback(async () => {
    const response = await trainService.searchTrains(searchParams);
    const list = Array.isArray(response) ? response : response?.data;
    return Array.isArray(list) ? list : [];
  }, [searchParams]);

  const { data, loading: isLoading, error, refresh } = useAsyncResource(loadTrains);
  const trains = useMemo(() => data || [], [data]);

  // Helper: resolve classes array from either backend shape (classAvailabilities) or mock shape (classes)
  const getClasses = (train) => train.classAvailabilities || train.classes || [];

  // ── Multi-stage Filtering ─────────────────────────────────────────────────────
  // 1. First partition & filter by Date & Departure constraints
  const scopeFilteredTrains = useMemo(() => {
    return trains.filter((train) => {
      const trainDate = train.travelDate || train.journeyDate || activeJourneyDate;
      const isPastDay = trainDate < todayStr;
      const isDeparted = train.departed === true || isTrainDeparted(train.departureTime, trainDate);

      // Rule for Regular Non-Admin Users:
      // "currently don't show the departed trains which was departed till yesterday
      // show only todays all the trains including departed trains"
      if (!isUserAdmin) {
        // Hide any trains departed yesterday or earlier
        if (isPastDay) return false;

        // If user searched for a past date, hide past departed trains
        if (isViewingPast) return false;
      } else {
        // Admin Scope Filter
        if (adminScheduleScope === 'TODAY' && trainDate !== todayStr) return false;
        if (adminScheduleScope === 'PAST' && trainDate >= todayStr) return false;
        if (adminScheduleScope === 'UPCOMING' && (trainDate < todayStr || (trainDate === todayStr && isDeparted))) return false;

        // Admin Status Filter
        if (adminStatusFilter === 'DEPARTED' && !isDeparted) return false;
        if (adminStatusFilter === 'ON_TIME' && (isDeparted || train.departureStatus === 'DELAYED')) return false;
        if (adminStatusFilter === 'DELAYED' && train.departureStatus !== 'DELAYED') return false;
      }

      // User Departure View Toggle ('ALL' | 'UPCOMING' | 'DEPARTED')
      if (departureViewFilter === 'UPCOMING' && isDeparted) return false;
      if (departureViewFilter === 'DEPARTED' && !isDeparted) return false;

      return true;
    });
  }, [
    trains,
    activeJourneyDate,
    todayStr,
    isUserAdmin,
    isViewingPast,
    adminScheduleScope,
    adminStatusFilter,
    departureViewFilter
  ]);

  // 2. Secondary Facet Filtering (Classes, Types, Time slots, Pricing)
  const filteredTrains = useMemo(() => {
    return scopeFilteredTrains.filter((train) => {
      const trainClasses = getClasses(train);
      const trainType = train.trainType || train.type || '';

      // Class filter
      if (filters.classes.length > 0) {
        const hasClass = trainClasses.some((c) => filters.classes.includes(c.travelClass));
        if (!hasClass) return false;
      }

      // Train type
      if (filters.types.length > 0) {
        if (!filters.types.includes(trainType)) return false;
      }

      // Available only
      if (filters.availableOnly) {
        const hasAvailable = trainClasses.some((c) => c.status === 'AVAILABLE');
        if (!hasAvailable) return false;
      }

      // AC Only
      if (filters.acOnly) {
        const acCodes = [
          '1A', '2A', '3A', '3E', 'CC', 'EC', 'EA',
          'FIRST_AC', 'SECOND_AC', 'THIRD_AC', 'AC_THREE_TIER_ECONOMY',
          'AC_CHAIR_CAR', 'EXECUTIVE_CHAIR_CAR', 'EXECUTIVE_ANUBHUTI'
        ];
        const hasAC = trainClasses.some((c) => acCodes.includes((c.travelClass || '').toUpperCase()));
        if (!hasAC) return false;
      }

      // Max price
      if (filters.maxPrice && trainClasses.length > 0) {
        const fares = trainClasses.map((c) => c.fare).filter((f) => typeof f === 'number' && f > 0);
        if (fares.length > 0) {
          const minFare = Math.min(...fares);
          if (minFare > filters.maxPrice) return false;
        }
      }

      return true;
    });
  }, [scopeFilteredTrains, filters]);

  // 3. Sorting
  const sortedTrains = useMemo(() => {
    return [...filteredTrains].sort((a, b) => {
      if (sortBy === 'DEPARTURE_EARLIEST') {
        return (a.departureTime || '').localeCompare(b.departureTime || '');
      }
      if (sortBy === 'DURATION_SHORTEST') {
        const dA = a.durationMinutes ?? parseInt(a.duration) ?? 0;
        const dB = b.durationMinutes ?? parseInt(b.duration) ?? 0;
        return dA - dB;
      }
      if (sortBy === 'PRICE_LOWEST') {
        const faresA = getClasses(a).map((c) => c.fare).filter((f) => typeof f === 'number');
        const faresB = getClasses(b).map((c) => c.fare).filter((f) => typeof f === 'number');
        const minA = faresA.length ? Math.min(...faresA) : 0;
        const minB = faresB.length ? Math.min(...faresB) : 0;
        return minA - minB;
      }
      if (sortBy === 'ON_TIME') {
        return (b.onTimeRating || 0) - (a.onTimeRating || 0);
      }
      return 0;
    });
  }, [filteredTrains, sortBy]);

  // Count calculations for segmented filter
  const todayDepartedCount = useMemo(() => {
    return trains.filter((t) => {
      const d = t.travelDate || t.journeyDate || activeJourneyDate;
      return d === todayStr && (t.departed === true || isTrainDeparted(t.departureTime, d));
    }).length;
  }, [trains, activeJourneyDate, todayStr]);

  const todayUpcomingCount = useMemo(() => {
    return trains.filter((t) => {
      const d = t.travelDate || t.journeyDate || activeJourneyDate;
      return d === todayStr && !(t.departed === true || isTrainDeparted(t.departureTime, d));
    }).length;
  }, [trains, activeJourneyDate, todayStr]);

  const handleToggleCompare = (train) => {
    const tid = train.id || train.trainId;
    setCompareTrains((prev) => {
      const exists = prev.some((t) => (t.id || t.trainId) === tid);
      if (exists) {
        return prev.filter((t) => (t.id || t.trainId) !== tid);
      } else {
        if (prev.length >= 3) return prev;
        return [...prev, train];
      }
    });
  };

  const handleResetFilters = () => {
    setFilters({
      classes: [],
      types: [],
      departureTimeSlots: [],
      availableOnly: false,
      acOnly: false,
      maxPrice: 4500
    });
    setDepartureViewFilter('ALL');
  };

  const handleQuickDateSelect = (newDate) => {
    if (!isUserAdmin) return;
    setSearchParams(
      (prev) => ({
        ...prev,
        journeyDate: newDate
      }),
      true
    );
  };

  const activeFiltersCount =
    filters.classes.length +
    filters.types.length +
    filters.departureTimeSlots.length +
    (filters.availableOnly ? 1 : 0) +
    (filters.acOnly ? 1 : 0);

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4 pb-20">
      {/* Route Summary & Modify Header */}
      <SearchSummaryBar
        onToggleFilters={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
        activeFiltersCount={activeFiltersCount}
      />

      <Drawer isOpen={isMobileFiltersOpen} onClose={() => setIsMobileFiltersOpen(false)} title="Refine your search" position="left">
        <SearchFilters filters={filters} onChange={setFilters} onReset={handleResetFilters} totalResultsCount={sortedTrains.length} />
        <Button className="w-full mt-4" onClick={() => setIsMobileFiltersOpen(false)}>Show {sortedTrains.length} trains</Button>
      </Drawer>

      {/* ── Admin Operations & Schedule Filter Toolbar (strictly for verified Admin users) ── */}
      {isUserAdmin && (
        <div className="bg-gradient-to-r from-amber-500/10 via-blue-500/10 to-indigo-500/10 dark:from-amber-950/30 dark:via-blue-950/30 dark:to-indigo-950/30 border border-amber-300/80 dark:border-amber-800/80 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-amber-500 dark:bg-amber-600 text-white shadow-xs">
                <Shield className="w-3.5 h-3.5" />
                Admin Schedule Inspector
              </span>
              <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                Viewing schedule for <strong className="text-slate-900 dark:text-white font-mono">{activeJourneyDate}</strong>
                {isViewingToday ? ' (Today Live)' : isViewingPast ? ' (Past / Historical)' : ' (Upcoming Future)'}
              </span>
            </div>

            {/* Quick Date Switchers for Admin */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Jump Date:</span>
              <button
                type="button"
                onClick={() => handleQuickDateSelect(yesterdayStr)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  activeJourneyDate === yesterdayStr
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-amber-500'
                }`}
              >
                Yesterday (Past)
              </button>

              <button
                type="button"
                onClick={() => handleQuickDateSelect(todayStr)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  activeJourneyDate === todayStr
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-blue-500'
                }`}
              >
                Today (Live)
              </button>

              <button
                type="button"
                onClick={() => handleQuickDateSelect(tomorrowStr)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  activeJourneyDate === tomorrowStr
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-indigo-500'
                }`}
              >
                Tomorrow (Future)
              </button>

              <input
                type="date"
                value={activeJourneyDate}
                onChange={(e) => e.target.value && handleQuickDateSelect(e.target.value)}
                className="px-2 py-0.5 rounded-lg text-xs font-mono bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
                title="Select arbitrary schedule date"
              />
            </div>
          </div>

          {/* Admin Schedule Scope & Status Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-200/50 dark:border-amber-900/40 text-xs">
            {/* Scope selection */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Scope:</span>
              {[
                { id: 'ALL', label: 'All Schedules' },
                { id: 'TODAY', label: "Today's Live / Departed" },
                { id: 'UPCOMING', label: 'Upcoming / Future' },
                { id: 'PAST', label: 'Past Historical' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setAdminScheduleScope(s.id)}
                  className={`px-2.5 py-0.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    adminScheduleScope === s.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xs'
                      : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Status selection */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Status:</span>
              <select
                value={adminStatusFilter}
                onChange={(e) => setAdminStatusFilter(e.target.value)}
                className="px-2 py-1 rounded-md text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none cursor-pointer font-medium"
              >
                <option value="ALL">All Statuses</option>
                <option value="ON_TIME">On-Time / Scheduled</option>
                <option value="DEPARTED">Departed Only</option>
                <option value="DELAYED">Delayed / Running</option>
              </select>

              <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 cursor-pointer select-none ml-2">
                <input
                  type="checkbox"
                  checked={showAdminTelemetry}
                  onChange={(e) => setShowAdminTelemetry(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-0"
                />
                <span>Show Ops Telemetry</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Main Results Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Desktop Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-4 sticky top-20">
          <SearchFilters
            filters={filters}
            onChange={setFilters}
            onReset={handleResetFilters}
            totalResultsCount={sortedTrains.length}
          />
        </div>

        {/* Right Train Cards List */}
        <div className="lg:col-span-8 space-y-3">
          {/* Sorting, Count & Quick Departure View Segment */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xs space-y-2.5 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs text-slate-700 dark:text-slate-300 font-bold block">
                  Showing <strong className="text-blue-600 dark:text-blue-400 font-black">{sortedTrains.length}</strong> trains between{' '}
                  {searchParams.fromStation.city} and {searchParams.toStation.city}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Journey Date: <strong className="text-slate-700 dark:text-slate-300">{activeJourneyDate}</strong>
                  {isViewingToday && ' • Today'}
                </span>
              </div>

              <div className="flex items-center gap-2 min-w-[200px]">
                <Select
                  size="sm"
                  aria-label="Sort trains"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  options={[
                    { value: 'DEPARTURE_EARLIEST', label: 'Earliest Departure', icon: <Clock className="w-3.5 h-3.5 text-blue-500" /> },
                    { value: 'DURATION_SHORTEST', label: 'Fastest (Duration)', icon: <Zap className="w-3.5 h-3.5 text-amber-500" /> },
                    { value: 'PRICE_LOWEST', label: 'Lowest Price First', icon: <TrendingDown className="w-3.5 h-3.5 text-emerald-500" /> },
                    { value: 'ON_TIME', label: 'Highest Punctuality', icon: <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" /> }
                  ]}
                  leftIcon={<ArrowUpDown className="w-3.5 h-3.5" />}
                />
              </div>
            </div>

            {/* Quick Segment Filter for End-Users: All vs Upcoming vs Departed */}
            {isViewingToday && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">
                  Quick View:
                </span>

                <div className="flex items-center gap-1.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setDepartureViewFilter('ALL')}
                    className={`flex-1 sm:flex-initial px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      departureViewFilter === 'ALL'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    All Today&apos;s Trains ({trains.length})
                  </button>

                  <button
                    type="button"
                    onClick={() => setDepartureViewFilter('UPCOMING')}
                    className={`flex-1 sm:flex-initial px-3 py-1 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      departureViewFilter === 'UPCOMING'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Upcoming Only ({todayUpcomingCount})
                  </button>

                  <button
                    type="button"
                    onClick={() => setDepartureViewFilter('DEPARTED')}
                    className={`flex-1 sm:flex-initial px-3 py-1 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      departureViewFilter === 'DEPARTED'
                        ? 'bg-rose-600 text-white shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <AlertTriangle className="w-3 h-3 text-rose-500" />
                    Departed ({todayDepartedCount})
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Compare Floating Bar */}
          {compareTrains.length > 0 && (
            <div className="bg-blue-600 dark:bg-blue-700 text-white rounded-2xl p-3 px-4 shadow-lg flex items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-center gap-2 text-xs font-bold">
                <Scale className="w-4 h-4" />
                <span>{compareTrains.length} Trains selected to compare</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCompareTrains([])}
                  className="text-xs text-blue-200 hover:text-white underline cursor-pointer"
                >
                  Clear
                </button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsCompareModalOpen(true)}
                  className="bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 border-none font-bold"
                >
                  Open Comparison ({compareTrains.length}/3)
                </Button>
              </div>
            </div>
          )}

          {/* Cards or Skeletons */}
          {isLoading ? (
            <div role="status" aria-label="Loading available trains">
              <SkeletonLoader count={4} />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center gap-4 py-14 text-center bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-2xl px-6">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                <Train className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <p className="text-base font-bold text-red-700 dark:text-red-400">Trains are temporarily unavailable</p>
                <p className="text-xs text-red-500 dark:text-red-500 mt-1 max-w-sm">Please try again in a moment. Your search details are preserved.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => refresh()}>
                Retry
              </Button>
            </div>
          ) : sortedTrains.length === 0 ? (
            <EmptyState
              icon={<Train className="w-8 h-8" />}
              title="No direct trains found matching your schedule filters"
              description="Try adjusting your travel dates, resetting filters, or switching departure scope."
              actionText="Reset All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <Stagger stagger={0.03} className="space-y-2.5 sm:space-y-3">
              {sortedTrains.map((train, idx) => {
                const key = train.id || train.trainId || train.trainNumber || idx;
                const trainId = train.id || train.trainId;
                return (
                  <StaggerItem key={key} className="space-y-1">
                    <TrainCard
                      train={train}
                      travelDate={activeJourneyDate}
                      onOpenDetails={setDetailsTrain}
                      onToggleCompare={handleToggleCompare}
                      isComparing={compareTrains.some((t) => (t.id || t.trainId) === trainId)}
                    />

                    {/* Admin Telemetry Sub-strip when enabled */}
                    {isUserAdmin && showAdminTelemetry && (
                      <div className="mx-2 px-3 py-1.5 rounded-lg bg-amber-500/10 dark:bg-amber-950/30 border border-amber-300/40 dark:border-amber-800/40 flex flex-wrap items-center justify-between text-[10px] font-mono text-slate-600 dark:text-slate-400">
                        <span>Rake ID: {train.trainId || train.id}</span>
                        <span>Dep Status: {train.departureStatus || (train.departed ? 'DEPARTED' : 'ON_TIME')}</span>
                        <span>Distance: {train.distanceKm || 493} km</span>
                        <span>Stops: {train.stops?.length || 5} nodes</span>
                        <span>OTP: {train.onTimeRating || 95}%</span>
                      </div>
                    )}
                  </StaggerItem>
                );
              })}
            </Stagger>
          )}
        </div>
      </div>

      {/* Train Details Modal */}
      <TrainDetailsModal
        train={detailsTrain}
        travelDate={activeJourneyDate}
        isOpen={Boolean(detailsTrain)}
        onClose={() => setDetailsTrain(null)}
        onSelectBooking={(train) => {
          const success = selectTrainForBooking(train, '3A');
          if (!success) return;
          if (!isAuthenticated) {
            navigate('/login?returnUrl=' + encodeURIComponent('/booking'));
            return;
          }
          navigate('/booking');
        }}
      />

      {/* Train Compare Modal */}
      <TrainCompareModal
        trains={compareTrains}
        travelDate={activeJourneyDate}
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onRemoveTrain={(id) => setCompareTrains((p) => p.filter((t) => t.id !== id))}
        onSelectBooking={(train) => {
          const success = selectTrainForBooking(train, '3A');
          if (!success) return;
          if (!isAuthenticated) {
            navigate('/login?returnUrl=' + encodeURIComponent('/booking'));
            return;
          }
          navigate('/booking');
        }}
      />
    </PageTransition>
  );
};

export default SearchResultsPage;
