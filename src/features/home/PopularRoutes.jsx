import { useState, useEffect } from 'react';
import { useBooking } from "../../context/useBooking.js";
import { useUI } from "../../context/useUI.js";
import { trainService } from '../../services/api/train.service.js';
import { ArrowRight, Zap, TrendingUp, Clock } from 'lucide-react';
import { localDate } from './journey.js';

const DEFAULT_CORRIDORS = [
  { fromCode: 'ADI', toCode: 'MMCT', fromCity: 'Ahmedabad', toCity: 'Mumbai', count: 'Daily Express Services', time: '5h 25m', price: '₹675+' },
  { fromCode: 'NDLS', toCode: 'MMCT', fromCity: 'New Delhi', toCity: 'Mumbai', count: 'High-Speed Rajdhani Corridor', time: '15h 32m', price: '₹2,360+' },
  { fromCode: 'SBC', toCode: 'MAS', fromCity: 'Bengaluru', toCity: 'Chennai', count: 'Vande Bharat Route', time: '4h 15m', price: '₹480+' },
  { fromCode: 'NDLS', toCode: 'BSB', fromCity: 'New Delhi', toCity: 'Varanasi', count: 'Vande Bharat Express', time: '8h 00m', price: '₹1,150+' },
  { fromCode: 'CSMT', toCode: 'MAO', fromCity: 'Mumbai', toCity: 'Goa', count: 'Konkan Scenic Route', time: '7h 45m', price: '₹920+' },
  { fromCode: 'JP', toCode: 'NDLS', fromCity: 'Jaipur', toCity: 'New Delhi', count: 'Double Decker & Vande Bharat', time: '3h 40m', price: '₹410+' }
];

export const PopularRoutes = () => {
  const { setSearchParams } = useBooking();
  const { setCurrentView } = useUI();
  const [stations, setStations] = useState([]);

  useEffect(() => {
    let isMounted = true;
    trainService.getStations().then((res) => {
      const list = Array.isArray(res) ? res : res?.data || [];
      if (isMounted && list.length > 0) {
        setStations(list);
      }
    }).catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const handleRouteClick = (fromCode, toCode, fromCity, toCity) => {
    const todayStr = localDate();
    const fromStation =
      stations.find((s) => s.code === fromCode || s.city?.toLowerCase() === fromCity.toLowerCase()) ||
      { code: fromCode, name: `${fromCity} Junction`, city: fromCity };
    const toStation =
      stations.find((s) => s.code === toCode || s.city?.toLowerCase() === toCity.toLowerCase()) ||
      { code: toCode, name: `${toCity} Central`, city: toCity };

    setSearchParams((prev) => ({
      ...prev,
      fromStation,
      toStation,
      journeyDate: todayStr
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
        {DEFAULT_CORRIDORS.map((route, idx) => (
          <div
            key={idx}
            onClick={() => handleRouteClick(route.fromCode, route.toCode, route.fromCity, route.toCity)}
            className="bg-white dark:bg-slate-900 hover:bg-slate-50/90 dark:hover:bg-slate-800/80 border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md group"
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <span>{route.fromCity}</span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform" />
                <span>{route.toCity}</span>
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
        ))}
      </div>
    </div>
  );
};

export default PopularRoutes;
