/**
 * RailConnect — Core Data Contracts & Models (Pure JavaScript)
 * Version: 3.0.0-PROD
 * Matches UI_INTEGRATION_GUIDE_TRAIN_OPERATIONS_AND_BOOKING.md
 */

/**
 * Standard Train Types
 * @type {readonly ['VANDE_BHARAT', 'RAJDHANI', 'SHATABDI', 'TEJAS', 'SUPERFAST', 'EXPRESS', 'GARIB_RATH', 'AMRIT_BHARAT', 'SPECIAL']}
 */
export const TRAIN_TYPES = Object.freeze([
  'VANDE_BHARAT',
  'RAJDHANI',
  'SHATABDI',
  'TEJAS',
  'SUPERFAST',
  'EXPRESS',
  'GARIB_RATH',
  'AMRIT_BHARAT',
  'SPECIAL'
]);

/**
 * Standard Travel Classes
 * @type {readonly ['1A', '2A', '3A', '3E', 'EC', 'CC', 'SL', '2S', 'UR']}
 */
export const TRAVEL_CLASSES = Object.freeze([
  '1A', // First AC
  '2A', // 2-Tier AC
  '3A', // 3-Tier AC
  '3E', // 3-Tier AC Economy
  'EC', // Executive Chair Car
  'CC', // AC Chair Car
  'SL', // Sleeper Class
  '2S', // Second Sitting
  'UR'  // Unreserved / General
]);

/**
 * Train Type Visual Badges & Styling Tokens
 */
export const TRAIN_TYPE_METADATA = Object.freeze({
  VANDE_BHARAT: {
    label: 'Vande Bharat Express',
    shortLabel: 'Vande Bharat',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    speed: '160 km/h',
    category: 'Semi-High Speed'
  },
  RAJDHANI: {
    label: 'Rajdhani Express',
    shortLabel: 'Rajdhani',
    badgeClass: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30',
    speed: '130 km/h',
    category: 'National Capital Corridor'
  },
  SHATABDI: {
    label: 'Shatabdi Express',
    shortLabel: 'Shatabdi',
    badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    speed: '130 km/h',
    category: 'Intercity Day Express'
  },
  TEJAS: {
    label: 'Tejas Express',
    shortLabel: 'Tejas',
    badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
    speed: '130 km/h',
    category: 'Premium Express'
  },
  AMRIT_BHARAT: {
    label: 'Amrit Bharat Express',
    shortLabel: 'Amrit Bharat',
    badgeClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
    speed: '130 km/h',
    category: 'Push-Pull Superfast'
  },
  SUPERFAST: {
    label: 'Superfast Express',
    shortLabel: 'Superfast',
    badgeClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
    speed: '110 km/h',
    category: 'Intercity Superfast'
  },
  EXPRESS: {
    label: 'Mail / Express',
    shortLabel: 'Express',
    badgeClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
    speed: '100 km/h',
    category: 'Long Distance'
  },
  GARIB_RATH: {
    label: 'Garib Rath Express',
    shortLabel: 'Garib Rath',
    badgeClass: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30',
    speed: '110 km/h',
    category: 'Economy AC'
  },
  SPECIAL: {
    label: 'Festival / Emergency Special',
    shortLabel: 'Special',
    badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    speed: '110 km/h',
    category: 'Operational Special'
  }
});

/**
 * Standard Rake Templates with Pre-configured Rolling Stock Layouts
 */
export const DEFAULT_RAKE_TEMPLATES = Object.freeze([
  {
    code: 'VANDE_BHARAT_16',
    name: 'Vande Bharat 16-Car Trainset',
    description: '16-Coach Semi-High Speed EMU Trainset (14 Chair Cars + 2 Executive Cars)',
    trainType: 'VANDE_BHARAT',
    totalCoaches: 16,
    totalCapacity: 1128,
    classBreakdown: { CC: 14, EC: 2 },
    coaches: [
      { coachNumber: 'E1', travelClass: 'EC', totalSeats: 52 },
      { coachNumber: 'E2', travelClass: 'EC', totalSeats: 52 },
      ...Array.from({ length: 14 }, (_, i) => ({
        coachNumber: `C${i + 1}`,
        travelClass: 'CC',
        totalSeats: 78
      }))
    ]
  },
  {
    code: 'RAJDHANI_LHB_22',
    name: 'Rajdhani 22-Car LHB Rake',
    description: 'Premier overnight high-speed rake with First AC, 2AC, and 3AC coaches',
    trainType: 'RAJDHANI',
    totalCoaches: 22,
    totalCapacity: 1280,
    classBreakdown: { '1A': 1, '2A': 5, '3A': 14, '3E': 2 },
    coaches: [
      { coachNumber: 'H1', travelClass: '1A', totalSeats: 24 },
      ...Array.from({ length: 5 }, (_, i) => ({
        coachNumber: `A${i + 1}`,
        travelClass: '2A',
        totalSeats: 52
      })),
      ...Array.from({ length: 14 }, (_, i) => ({
        coachNumber: `B${i + 1}`,
        travelClass: '3A',
        totalSeats: 72
      })),
      { coachNumber: 'M1', travelClass: '3E', totalSeats: 83 },
      { coachNumber: 'M2', travelClass: '3E', totalSeats: 83 }
    ]
  },
  {
    code: 'SHATABDI_12',
    name: 'Shatabdi 12-Car LHB Rake',
    description: 'Premium daytime intercity rake (10 AC Chair Cars + 2 Executive Cars)',
    trainType: 'SHATABDI',
    totalCoaches: 12,
    totalCapacity: 884,
    classBreakdown: { CC: 10, EC: 2 },
    coaches: [
      { coachNumber: 'E1', travelClass: 'EC', totalSeats: 52 },
      { coachNumber: 'E2', travelClass: 'EC', totalSeats: 52 },
      ...Array.from({ length: 10 }, (_, i) => ({
        coachNumber: `C${i + 1}`,
        travelClass: 'CC',
        totalSeats: 78
      }))
    ]
  },
  {
    code: 'TEJAS_16',
    name: 'Tejas Express 16-Car Rake',
    description: 'Ultra-modern smart coaches with infotainment and ergonomic seats',
    trainType: 'TEJAS',
    totalCoaches: 16,
    totalCapacity: 1128,
    classBreakdown: { CC: 14, EC: 2 },
    coaches: [
      { coachNumber: 'E1', travelClass: 'EC', totalSeats: 52 },
      { coachNumber: 'E2', travelClass: 'EC', totalSeats: 52 },
      ...Array.from({ length: 14 }, (_, i) => ({
        coachNumber: `C${i + 1}`,
        travelClass: 'CC',
        totalSeats: 78
      }))
    ]
  },
  {
    code: 'AMRIT_BHARAT_22',
    name: 'Amrit Bharat 22-Car Push-Pull Rake',
    description: 'Dual WAP-5 push-pull locomotive train with Sleeper and General coaches',
    trainType: 'AMRIT_BHARAT',
    totalCoaches: 22,
    totalCapacity: 1834,
    classBreakdown: { SL: 12, '2S': 8, UR: 2 },
    coaches: [
      ...Array.from({ length: 12 }, (_, i) => ({
        coachNumber: `S${i + 1}`,
        travelClass: 'SL',
        totalSeats: 80
      })),
      ...Array.from({ length: 8 }, (_, i) => ({
        coachNumber: `D${i + 1}`,
        travelClass: '2S',
        totalSeats: 100
      })),
      { coachNumber: 'GS1', travelClass: 'UR', totalSeats: 100 },
      { coachNumber: 'GS2', travelClass: 'UR', totalSeats: 100 }
    ]
  },
  {
    code: 'SUPERFAST_IC_20',
    name: 'Standard Superfast 20-Car Rake',
    description: 'High capacity mixed corridor rake with AC, Sleeper, and General stock',
    trainType: 'SUPERFAST',
    totalCoaches: 20,
    totalCapacity: 1540,
    classBreakdown: { '2A': 2, '3A': 6, SL: 8, '2S': 4 },
    coaches: [
      { coachNumber: 'A1', travelClass: '2A', totalSeats: 52 },
      { coachNumber: 'A2', travelClass: '2A', totalSeats: 52 },
      ...Array.from({ length: 6 }, (_, i) => ({
        coachNumber: `B${i + 1}`,
        travelClass: '3A',
        totalSeats: 72
      })),
      ...Array.from({ length: 8 }, (_, i) => ({
        coachNumber: `S${i + 1}`,
        travelClass: 'SL',
        totalSeats: 80
      })),
      ...Array.from({ length: 4 }, (_, i) => ({
        coachNumber: `D${i + 1}`,
        travelClass: '2S',
        totalSeats: 100
      }))
    ]
  }
]);

/**
 * Helper to compute return train timetable and stop sequence automatically
 * @param {Array<object>} forwardStops
 * @param {string} returnDepartureTime
 * @param {number} [_turnaroundMinutes]
 */
export function buildReturnTrainSchedule(forwardStops = [], returnDepartureTime = '15:00', _turnaroundMinutes = 60) {
  if (!Array.isArray(forwardStops) || forwardStops.length === 0) return [];

  const reversed = [...forwardStops].reverse();
  const totalDistance = forwardStops[forwardStops.length - 1]?.distanceFromSourceKm || 500;

  let [hours, mins] = returnDepartureTime.split(':').map(Number);
  if (isNaN(hours)) hours = 15;
  if (isNaN(mins)) mins = 0;

  let currentMinuteOfDay = hours * 60 + mins;

  return reversed.map((stop, index) => {
    const isFirst = index === 0;
    const isLast = index === reversed.length - 1;

    // Calculate distance from new source
    const distFromNewSource = Math.max(0, totalDistance - (stop.distanceFromSourceKm || 0));

    // Halt duration
    const halt = isFirst || isLast ? 0 : (stop.haltDurationMinutes || 2);

    // Approximate travel time between previous stop and this stop
    if (!isFirst) {
      const prevStop = reversed[index - 1];
      const deltaDist = Math.abs((prevStop.distanceFromSourceKm || 0) - (stop.distanceFromSourceKm || 0));
      // Average 85 km/h
      const transitMinutes = Math.max(10, Math.round((deltaDist / 85) * 60));
      currentMinuteOfDay += transitMinutes;
    }

    const arrivalMinute = currentMinuteOfDay;
    const departureMinute = currentMinuteOfDay + halt;
    currentMinuteOfDay = departureMinute;

    const formatTime = (totalMins) => {
      const dayMins = totalMins % (24 * 60);
      const h = Math.floor(dayMins / 60);
      const m = dayMins % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    return {
      stationCode: stop.stationCode,
      stopNumber: index + 1,
      arrivalTime: isFirst ? null : formatTime(arrivalMinute),
      departureTime: isLast ? null : formatTime(departureMinute),
      haltDurationMinutes: halt,
      distanceFromSourceKm: distFromNewSource,
      dayNumber: Math.floor(arrivalMinute / (24 * 60)) + 1,
      platformNumber: stop.platformNumber || (index % 2 === 0 ? '1' : '2')
    };
  });
}
