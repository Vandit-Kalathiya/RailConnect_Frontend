import React from 'react';
import { POPULAR_ROUTES, STATIONS } from '../../data/mockData.js';
import { useBooking } from '../../context/BookingContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { ArrowRight, Zap, TrendingUp, Clock } from 'lucide-react';

export const PopularRoutes = () => {
  const { setSearchParams } = useBooking();
  const { setCurrentView } = useUI();

  const handleRouteClick = (fromCity, toCity) => {
    const from = STATIONS.find((s) => s.city.toLowerCase() === fromCity.toLowerCase()) || STATIONS[0];
    const to = STATIONS.find((s) => s.city.toLowerCase() === toCity.toLowerCase()) || STATIONS[1];

    setSearchParams((prev) => ({
      ...prev,
      fromStation: from,
      toStation: to
    }));

    setCurrentView('SEARCH_RESULTS');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Popular Railway Corridors & Vande Bharat Routes
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            High-frequency routes with maximum confirmed seat availability
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {POPULAR_ROUTES.map((route, idx) => {
          const fromCityName = route.from.split('(')[0].trim();
          const toCityName = route.to.split('(')[0].trim();

          return (
            <div
              key={idx}
              onClick={() => handleRouteClick(fromCityName, toCityName)}
              className="bg-white dark:bg-slate-900 hover:bg-slate-50/90 dark:hover:bg-slate-800/80 border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md group"
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <span>{fromCityName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform" />
                  <span>{toCityName}</span>
                </div>
                <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                  {route.price}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-500" /> {route.count}
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Clock className="w-3 h-3 text-slate-400" /> {route.time}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
