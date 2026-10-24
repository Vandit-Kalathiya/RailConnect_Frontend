import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';
import { useBooking } from '../../context/useBooking.js';
import { Button } from '../../components/ui/Button.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { MotionCard, AnimatedNumber, motion } from '../../components/ui/Motion.jsx';
import { pulse } from '../../lib/motion.js';
import {
  Clock,
  ArrowRight,
  Utensils,
  Zap,
  Info,
  Scale,
  Flame,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Timer
} from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { isTrainDeparted, getMinutesUntilDeparture } from '../../utils/validation/validators.js';
import { TRAIN_TYPE_METADATA } from '../../types/railconnect.js';

export const TrainCard = ({
  train,
  onOpenDetails,
  onToggleCompare,
  isComparing = false,
  travelDate = null
}) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { selectTrainForBooking } = useBooking();

  // Normalize both backend and mock field shapes
  const classes = train.classAvailabilities || train.classes || [];
  const trainType = train.trainType || train.type || '';
  const fromStation = train.fromStation || {
    code: train.originStationCode || '',
    name: train.originStationName || '',
    city: train.originStationName?.split(' ')?.[0] || train.originStationCode || ''
  };
  const toStation = train.toStation || {
    code: train.destinationStationCode || '',
    name: train.destinationStationName || '',
    city: train.destinationStationName?.split(' ')?.[0] || train.destinationStationCode || ''
  };

  const [selectedClassCode, setSelectedClassCode] = useState(
    classes.length > 0 ? classes[0].travelClass : '3A'
  );

  // ─── Departure Guard ─────────────────────────────────────────────────────────
  const journeyDate = travelDate || train.travelDate || train.journeyDate || null;
  const depTime = train.departureTime || null;

  const computeDeparted = () =>
    train.departed === true || isTrainDeparted(depTime, journeyDate);

  const [departed, setDeparted] = useState(computeDeparted);
  const [minutesLeft, setMinutesLeft] = useState(() => getMinutesUntilDeparture(depTime, journeyDate));

  // Re-evaluate every 60 seconds
  const intervalRef = useRef(null);
  useEffect(() => {
    const tick = () => {
      setDeparted(computeDeparted());
      setMinutesLeft(getMinutesUntilDeparture(depTime, journeyDate));
    };
    intervalRef.current = setInterval(tick, 60_000);
    tick();
    return () => clearInterval(intervalRef.current);
  }, [depTime, journeyDate, train.departed]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeClassInfo =
    classes.find((c) => c.travelClass === selectedClassCode) || classes[0] || {};

  const getFareForClass = (cls) => {
    if (!cls) return 850;
    if (typeof cls.fare === 'number' && cls.fare > 0) return cls.fare;
    if (typeof cls.baseFare === 'number' && cls.baseFare > 0) return cls.baseFare;
    if (typeof cls.price === 'number' && cls.price > 0) return cls.price;

    const classPricing = {
      '1A': 2450,
      'FIRST_AC': 2450,
      '2A': 1650,
      'SECOND_AC': 1650,
      '3A': 1150,
      'THIRD_AC': 1150,
      '3E': 1020,
      'AC_THREE_TIER_ECONOMY': 1020,
      'CC': 850,
      'AC_CHAIR_CAR': 850,
      'EC': 1650,
      'EXECUTIVE_CHAIR_CAR': 1650,
      'EA': 1850,
      'EXECUTIVE_ANUBHUTI': 1850,
      'SL': 420,
      'SLEEPER': 420,
      '2S': 210,
      'SECOND_SITTING': 210
    };

    const code = (cls.travelClass || cls.class || '').toUpperCase();
    return classPricing[code] || 850;
  };

  const formatClassShort = (code) => {
    if (!code) return '';
    const upper = String(code).toUpperCase().trim();
    const map = {
      'EXECUTIVE_CHAIR_CAR': 'EC',
      'EXECUTIVE_ANUBHUTI': 'EA',
      'AC_CHAIR_CAR': 'CC',
      'FIRST_AC': '1A',
      'SECOND_AC': '2A',
      'THIRD_AC': '3A',
      'AC_THREE_TIER_ECONOMY': '3E',
      'SLEEPER': 'SL',
      'SECOND_SITTING': '2S',
      'SECOND_SEATING': '2S',
      'GENERAL': 'GN'
    };
    return map[upper] || upper;
  };

  const handleBookNow = (clsCode) => {
    if (departed) return;

    const enrichedTrain = {
      ...train,
      classes: classes.map((c) => ({
        ...c,
        fare: getFareForClass(c),
        baseFare: getFareForClass(c)
      }))
    };
    const success = selectTrainForBooking(enrichedTrain, clsCode);
    if (!success) return;
    if (!isAuthenticated) {
      navigate('/login?returnUrl=' + encodeURIComponent('/booking'));
      return;
    }
    navigate('/booking');
  };

  // OTP badge calculation
  const otpRating =
    train.onTimeRating ||
    (trainType === 'VANDE_BHARAT' ? 98 : trainType === 'RAJDHANI' ? 95 : 91);

  // Demand Forecast Badge
  const getCrowdForecastBadge = () => {
    const avail = activeClassInfo.availableSeats || 0;
    if (activeClassInfo.status === 'WL' || avail < 15) {
      return {
        label: 'Fast Filling',
        variant: 'destructive',
        icon: <Flame className="w-3 h-3 text-rose-500" />
      };
    } else if (avail < 40) {
      return {
        label: 'Moderate Rush',
        variant: 'warning',
        icon: <TrendingUp className="w-3 h-3 text-amber-500" />
      };
    }
    return {
      label: 'Good Availability',
      variant: 'success',
      icon: <CheckCircle2 className="w-3 h-3 text-emerald-500" />
    };
  };

  const crowdBadge = getCrowdForecastBadge();
  const showCountdown = !departed && minutesLeft !== null && minutesLeft <= 60;

  return (
    <MotionCard
      className={cn(
        'rc-card p-3 sm:p-4 transition-all border rounded-2xl relative overflow-hidden',
        departed
          ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/90 dark:border-slate-800/80 opacity-80 hover:opacity-100 shadow-2xs'
          : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600/60 shadow-xs hover:shadow-sm'
      )}
    >
      {/* ── Top Header Row: Train Identification & Badges ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {/* Train Number */}
          <span className="font-mono text-xs font-black bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 shrink-0">
            {train.trainNumber}
          </span>

          {/* Train Name */}
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-md">
            {train.trainName}
          </h3>

          {/* Train Type */}
          {(() => {
            const meta = TRAIN_TYPE_METADATA[trainType] || TRAIN_TYPE_METADATA[train.type];
            const badgeCls = meta?.badgeClass || 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/70 dark:border-blue-900/50';
            const label = meta?.shortLabel || trainType?.replace(/_/g, ' ') || 'Express';
            return (
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0 ${badgeCls}`}>
                {label}
              </span>
            );
          })()}

          {/* Running Days */}
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden md:inline">
            Runs: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{Array.isArray(train.runningDays) ? train.runningDays.join(', ') : 'Daily'}</strong>
          </span>

          {/* OTP Rating */}
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/60">
            <Zap className="w-3 h-3 text-emerald-500" />
            {otpRating}% On-Time
          </span>

          {/* Departed Badge */}
          {departed && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-rose-100 dark:bg-rose-950/90 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              Departed Today ({train.departureTime})
            </span>
          )}

          {/* Countdown Badge */}
          {showCountdown && (
            <motion.span variants={pulse} initial="initial" animate="animate" className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-amber-100 dark:bg-amber-950/90 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800 shrink-0">
              <Timer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              Departs in {minutesLeft}m
            </motion.span>
          )}
        </div>

        {/* Quick Utility Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleCompare(train)}
            className={cn(
              'h-7 px-2 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer border',
              isComparing
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-100/70 dark:bg-slate-800/70 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700'
            )}
            title="Compare Train"
          >
            <Scale className="w-3 h-3" />
            <span className="hidden sm:inline">{isComparing ? 'Comparing' : 'Compare'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDetails(train)}
            className="h-7 px-2 rounded-lg text-xs font-semibold flex items-center gap-1 bg-slate-100/70 dark:bg-slate-800/70 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 transition-colors cursor-pointer"
            title="View Route & Timings"
          >
            <Info className="w-3 h-3 text-blue-500" />
            <span className="hidden sm:inline">Schedule</span>
          </button>
        </div>
      </div>

      {/* ── Main Body: Timings Timeline + Class Chips + CTA ── */}
      <div className="pt-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Timings & Route Timeline */}
        <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-6 shrink-0 min-w-[280px]">
          {/* Origin */}
          <div className="text-left min-w-[80px]">
            <span className="text-lg sm:text-xl font-mono font-black text-slate-900 dark:text-white block leading-tight tabular-nums">
              {train.departureTime}
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
              {fromStation.code} ({fromStation.city})
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">
              Pl. {train.stops?.[0]?.platform || '1'}
            </span>
          </div>

          {/* Duration track */}
          <div className="flex flex-col items-center justify-center px-1 shrink-0 w-24 sm:w-28">
            <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-0.5">
              <Clock className="w-3 h-3 text-blue-500" />
              {train.durationMinutes
                ? `${Math.floor(train.durationMinutes / 60)}h ${train.durationMinutes % 60}m`
                : (train.duration || '5h 30m')}
            </span>
            <div className="w-full flex items-center justify-center relative my-0.5">
              <div className="h-[2px] w-full bg-slate-200 dark:bg-slate-700 rounded-full" />
              <div className="absolute w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 border border-white dark:border-slate-900 shadow-2xs" />
            </div>
            <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap">
              {train.stops?.length || 5} Halts • {train.distanceKm || 493} km
            </span>
          </div>

          {/* Destination */}
          <div className="text-right min-w-[80px]">
            <span className="text-lg sm:text-xl font-mono font-black text-slate-900 dark:text-white block leading-tight tabular-nums">
              {train.arrivalTime}
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
              {toStation.code} ({toStation.city})
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">
              Pl. {train.stops?.[train.stops?.length - 1]?.platform || '2'}
            </span>
          </div>
        </div>

        {/* Center: Streamlined Class Chips Strip (Section 5) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none flex-1 lg:px-2">
          {classes.map((cls) => {
            const isSelected = selectedClassCode === cls.travelClass;
            const isAvail = cls.status === 'AVAILABLE';
            const isRAC = cls.status === 'RAC';
            const isWL = cls.status === 'WAITLIST' || cls.status === 'WL';
            const shortCode = formatClassShort(cls.travelClass);
            const racSeats = cls.racAvailable ?? cls.racSeats ?? 8;
            const wlSeats = cls.waitlistAvailable ?? cls.waitlistCount ?? 12;
            const availableSeats = cls.availableSeats ?? 0;

            return (
              <button
                key={cls.travelClass}
                type="button"
                onClick={() => !departed && setSelectedClassCode(cls.travelClass)}
                disabled={departed}
                className={cn(
                  'px-2.5 py-1.5 rounded-xl border text-left transition-all select-none min-w-[98px] shrink-0 flex flex-col justify-between',
                  departed
                    ? 'cursor-not-allowed opacity-60 bg-slate-100/50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800'
                    : isSelected
                    ? 'bg-blue-50/90 dark:bg-blue-950/80 border-blue-600 dark:border-blue-400 shadow-2xs ring-1 ring-blue-500/30 cursor-pointer'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer'
                )}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                    {shortCode}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                    <AnimatedNumber value={getFareForClass(cls)} prefix="₹" />
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between gap-1 w-full">
                  {isAvail ? (
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      AVL {availableSeats}
                    </span>
                  ) : isRAC ? (
                    <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      RAC {racSeats}
                    </span>
                  ) : isWL ? (
                    <span className="text-[10px] font-mono font-bold text-orange-600 dark:text-orange-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
                      WL {wlSeats}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                      {cls.status || 'REGRET'}
                    </span>
                  )}

                  <span className="text-[9px] text-slate-400 dark:text-slate-500">
                    {cls.freeCancellationAvailable ? 'Free Can.' : 'Non-ref'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Action Button or Departed Status */}
        <div className="shrink-0 flex items-center justify-end">
          {departed ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs font-semibold whitespace-nowrap">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Departed Today</span>
            </div>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleBookNow(selectedClassCode)}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              className="h-9 px-3.5 text-xs font-bold shadow-xs whitespace-nowrap"
            >
              Book {formatClassShort(selectedClassCode)} • <AnimatedNumber value={getFareForClass(activeClassInfo)} prefix="₹" />
            </Button>
          )}
        </div>
      </div>

      {/* ── Micro Footer Line: Quota & Catering info ── */}
      <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500">
        <span className="truncate">
          PRS Quota Algorithm Auto-Assignment • Platform {train.stops?.[0]?.platform || '1'}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {train.pantryAvailable && (
            <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Utensils className="w-2.5 h-2.5 text-amber-500" /> Catering
            </span>
          )}
          <Badge variant={crowdBadge.variant} size="xs" className="text-[9px] py-0 px-1.5 h-4">
            {crowdBadge.label}
          </Badge>
        </div>
      </div>
    </MotionCard>
  );
};

export default TrainCard;
