import React from 'react';
import { Search, LayoutGrid, List, Plus } from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';

export const TripsHeaderToolbar = ({
  searchTerm,
  setSearchTerm,
  viewMode,
  setViewMode,
  onBookNewTrain
}) => {
  return (
    <div className="space-y-4">
      {/* Top Title & CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            My Travel Bookings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your Indian Railways e-tickets, download PDFs, and track instant refund settlements.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={onBookNewTrain}
          leftIcon={<Plus className="w-4 h-4" />}
          className="shadow-sm shadow-blue-500/20"
        >
          Book New Train
        </Button>
      </div>

      {/* Search & Layout View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        {/* Search Field */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by PNR, train name, or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 text-slate-900 placeholder-slate-400 text-xs border border-slate-200 rounded-xl pl-9 pr-3 py-2 outline-none focus:border-blue-600 focus:bg-white transition-all"
          />
        </div>

        {/* View Mode Toggle: Grid vs List */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-slate-900'
            }`}
            title="Grid View"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Grid</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-slate-900'
            }`}
            title="List View"
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">List</span>
          </button>
        </div>
      </div>
    </div>
  );
};
