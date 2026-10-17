import { useState, useEffect } from 'react';
import { ArrowLeftRight, Search } from 'lucide-react';
import { useBooking } from '../../context/useBooking.js';
import { useUI } from '../../context/useUI.js';
import { StationAutocomplete } from './StationAutocomplete.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { TRAVEL_CLASSES, QUOTA_TYPES } from '../../constants/index.js';
import { localDate, validateJourney, ensureFutureDate } from './journey.js';

export function HeroSearch() {
  const { searchParams, setSearchParams } = useBooking();
  const { navigateTo } = useUI();
  const [fromStation, setFromStation] = useState(searchParams.fromStation);
  const [toStation, setToStation] = useState(searchParams.toStation);
  const [journeyDate, setJourneyDate] = useState(() => ensureFutureDate(searchParams.journeyDate, localDate()));
  const [travelClass, setTravelClass] = useState(searchParams.travelClass || 'ALL');
  const [quota, setQuota] = useState(searchParams.quota || 'GN');
  const [error, setError] = useState('');

  // Keep journeyDate valid and clamped to today or future whenever searchParams changes
  useEffect(() => {
    const today = localDate();
    setJourneyDate(ensureFutureDate(searchParams.journeyDate, today));
  }, [searchParams.journeyDate]);

  const handleSwapStations = () => {
    const temp = fromStation;
    setFromStation(toStation);
    setToStation(temp);
  };

  const handleDateChange = (event) => {
    const value = event.target.value;
    const today = localDate();
    if (!value) {
      setJourneyDate('');
      return;
    }
    // Prevent past date selection
    setJourneyDate(value < today ? today : value);
    if (error) setError('');
  };

  const handleDateBlur = () => {
    const today = localDate();
    if (!journeyDate || journeyDate < today) {
      setJourneyDate(today);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const today = localDate();
    const validDate = ensureFutureDate(journeyDate, today);
    const message = validateJourney({ fromStation, toStation, journeyDate: validDate }, today);
    setError(message);
    if (message) return;
    setSearchParams({
      fromStation,
      toStation,
      journeyDate: validDate,
      travelClass,
      quota,
      passengersCount: 1
    });
    navigateTo('SEARCH_RESULTS');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rc-search-panel space-y-1"
      aria-labelledby="journey-search-title"
    >
      <div>
        <h2 id="journey-search-title" className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Where are you heading?
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Select origin, destination and travel date to find verified PRS trains.
        </p>
      </div>

      {/* Origin & Destination Station Inputs with Swap Connector */}
      <div className="space-y-2">
        <StationAutocomplete
          label="Departure Station"
          value={fromStation}
          onChange={setFromStation}
          placeholder="Origin city or station (e.g. New Delhi)"
        />

        <div className="relative flex items-center justify-center my-1 z-10">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-border/70" />
          </div>
          <button
            type="button"
            aria-label="Swap departure and destination stations"
            onClick={handleSwapStations}
            className="relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-card hover:bg-muted border border-border text-primary shadow-sm hover:scale-110 active:scale-95 transition-all cursor-pointer ring-4 ring-card group"
            title="Swap Origin and Destination"
          >
            <ArrowLeftRight className="w-4 h-4 rotate-90 group-hover:rotate-[270deg] transition-transform duration-300" />
          </button>
        </div>

        <StationAutocomplete
          label="Destination Station"
          value={toStation}
          onChange={setToStation}
          placeholder="Destination city or station (e.g. Mumbai CSMT)"
        />
      </div>

      {/* Travel Date Input & Quick Shortcuts */}
      <div className="space-y-2">
        <Input
          label="Travel Date"
          type="date"
          required
          min={localDate()}
          value={journeyDate}
          onChange={handleDateChange}
          onBlur={handleDateBlur}
        />
        <div className="flex gap-2 flex-wrap">
          {['Today', 'Tomorrow', 'In 2 days'].map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={journeyDate === localDate(index)}
              onClick={() => {
                setJourneyDate(localDate(index));
                setError('');
              }}
              className="rc-date-chip"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Class & Quota Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Select
          label="Travel Class"
          options={TRAVEL_CLASSES.map((item) => ({ value: item.code, label: item.label }))}
          value={travelClass}
          onChange={(event) => setTravelClass(event.target.value)}
        />
        <Select
          label="Booking Quota"
          options={QUOTA_TYPES.map((item) => ({ value: item.code, label: item.label }))}
          value={quota}
          onChange={(event) => setQuota(event.target.value)}
        />
      </div>

      {/* Validation Error Message */}
      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/60 p-3 border border-rose-200 dark:border-rose-900 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Search CTA */}
      <Button
        type="submit"
        size="lg"
        variant="primary"
        className="w-full text-base font-bold shadow-md shadow-primary/20"
        rightIcon={<Search className="w-5 h-5 ml-1" />}
      >
        Find Trains
      </Button>

      <p className="text-center text-[11px] text-muted-foreground">
        Review real-time live availability, tatkal quota, and fare breakdown before booking.
      </p>
    </form>
  );
}

export default HeroSearch;
