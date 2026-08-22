import React from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ArrowLeft, ArrowRight, Calendar, Users, SlidersHorizontal } from 'lucide-react';

export const SearchSummaryBar = ({ onToggleFilters, activeFiltersCount = 0 }) => {
  const { searchParams } = useBooking();
  const { setCurrentView } = useUI();

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 transition-colors">
      {/* Route & Back Link */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setCurrentView('HOME')}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          title="Back to search home"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
              {searchParams.fromStation.city} ({searchParams.fromStation.code})
            </span>
            <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
              {searchParams.toStation.city} ({searchParams.toStation.code})
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            <span className="flex items-center gap-1 font-medium">
              <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              {searchParams.journeyDate}
            </span>
            <span>•</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">
              Quota: {searchParams.quota}
            </span>
          </div>
        </div>
      </div>

      {/* Modify Search & Filter Trigger */}
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onToggleFilters}
          className="lg:hidden"
          leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
        >
          Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setCurrentView('HOME')}
        >
          Modify Search
        </Button>
      </div>
    </div>
  );
};
