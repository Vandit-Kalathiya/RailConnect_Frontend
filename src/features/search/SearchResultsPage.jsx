import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useBooking } from '../../context/BookingContext.jsx';
import { trainService } from '../../services/api/trainService.js';
import { SearchSummaryBar } from './SearchSummaryBar.jsx';
import { SearchFilters } from './SearchFilters.jsx';
import { TrainCard } from './TrainCard.jsx';
import { TrainDetailsModal } from './TrainDetailsModal.jsx';
import { TrainCompareModal } from './TrainCompareModal.jsx';
import { SkeletonLoader, EmptyState } from '../../components/ui/SkeletonLoader.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { 
  ArrowUpDown, 
  Sparkles, 
  Scale, 
  Train, 
  CheckCircle2, 
  Filter, 
  X, 
  Clock, 
  Zap, 
  TrendingDown, 
  ShieldCheck 
} from 'lucide-react';

export const SearchResultsPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { searchParams, selectTrainForBooking } = useBooking();
  const [trains, setTrains] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState('DEPARTURE_EARLIEST');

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

  useEffect(() => {
    setIsLoading(true);
    trainService
      .searchTrains(searchParams)
      .then((res) => {
        const trainList = Array.isArray(res) ? res : res?.data || [];
        setTrains(trainList);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, [searchParams]);

  // Filtering logic
  const filteredTrains = trains.filter((train) => {
    // Class filter
    if (filters.classes.length > 0) {
      const hasClass = train.classes?.some((c) => filters.classes.includes(c.travelClass));
      if (!hasClass) return false;
    }

    // Train type
    if (filters.types.length > 0) {
      if (!filters.types.includes(train.type)) return false;
    }

    // Available only
    if (filters.availableOnly) {
      const hasAvailable = train.classes?.some((c) => c.status === 'AVAILABLE');
      if (!hasAvailable) return false;
    }

    // AC Only
    if (filters.acOnly) {
      const hasAC = train.classes?.some((c) => ['1A', '2A', '3A', '3E', 'CC', 'EC'].includes(c.travelClass));
      if (!hasAC) return false;
    }

    // Max price
    if (filters.maxPrice) {
      const minFare = Math.min(...(train.classes?.map((c) => c.fare) || [9999]));
      if (minFare > filters.maxPrice) return false;
    }

    return true;
  });

  // Sorting logic
  const sortedTrains = [...filteredTrains].sort((a, b) => {
    if (sortBy === 'DEPARTURE_EARLIEST') {
      return a.departureTime.localeCompare(b.departureTime);
    }
    if (sortBy === 'DURATION_SHORTEST') {
      return a.duration.localeCompare(b.duration);
    }
    if (sortBy === 'PRICE_LOWEST') {
      const minA = Math.min(...(a.classes?.map((c) => c.fare) || [0]));
      const minB = Math.min(...(b.classes?.map((c) => c.fare) || [0]));
      return minA - minB;
    }
    if (sortBy === 'ON_TIME') {
      return (b.onTimeRating || 0) - (a.onTimeRating || 0);
    }
    return 0;
  });

  const handleToggleCompare = (train) => {
    setCompareTrains((prev) => {
      const exists = prev.some((t) => t.id === train.id);
      if (exists) {
        return prev.filter((t) => t.id !== train.id);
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
  };

  const activeFiltersCount =
    filters.classes.length +
    filters.types.length +
    filters.departureTimeSlots.length +
    (filters.availableOnly ? 1 : 0) +
    (filters.acOnly ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
      {/* Route Summary & Modify Header */}
      <SearchSummaryBar
        onToggleFilters={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
        activeFiltersCount={activeFiltersCount}
      />

      {/* Main Results Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Desktop Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-4 sticky top-24">
          <SearchFilters
            filters={filters}
            onChange={setFilters}
            onReset={handleResetFilters}
            totalResultsCount={sortedTrains.length}
          />
        </div>

        {/* Right Train Cards List */}
        <div className="lg:col-span-8 space-y-4">
          {/* Sorting & Result Count Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 transition-colors">
            <span className="text-xs text-slate-700 dark:text-slate-300 font-bold">
              Showing <strong className="text-blue-600 dark:text-blue-400">{sortedTrains.length}</strong> trains between{' '}
              {searchParams.fromStation.city} and {searchParams.toStation.city}
            </span>

            <div className="flex items-center gap-2 min-w-[220px]">
              <Select
                size="sm"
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
            <SkeletonLoader count={4} />
          ) : sortedTrains.length === 0 ? (
            <EmptyState
              icon={<Train className="w-8 h-8" />}
              title="No direct trains found matching your filters"
              description="Try adjusting your travel dates, resetting filters, or switching quotas."
              actionText="Reset All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <div className="space-y-4">
              {sortedTrains.map((train) => (
                <TrainCard
                  key={train.id}
                  train={train}
                  onOpenDetails={setDetailsTrain}
                  onToggleCompare={handleToggleCompare}
                  isComparing={compareTrains.some((t) => t.id === train.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Train Details Modal */}
      <TrainDetailsModal
        train={detailsTrain}
        isOpen={Boolean(detailsTrain)}
        onClose={() => setDetailsTrain(null)}
        onSelectBooking={(train) => {
          selectTrainForBooking(train, '3A');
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
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onRemoveTrain={(id) => setCompareTrains((p) => p.filter((t) => t.id !== id))}
        onSelectBooking={(train) => {
          selectTrainForBooking(train, '3A');
          if (!isAuthenticated) {
            navigate('/login?returnUrl=' + encodeURIComponent('/booking'));
            return;
          }
          navigate('/booking');
        }}
      />
    </div>
  );
};
