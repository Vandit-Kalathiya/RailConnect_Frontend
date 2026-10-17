export function localDate(offset = 0, now = new Date()) {
  const date = new Date(now);
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function validateJourney({ fromStation, toStation, journeyDate }, today = localDate()) {
  if (!fromStation?.code || !toStation?.code) return 'Choose both a departure and a destination station.';
  if (fromStation.code === toStation.code) return 'Choose a destination different from your departure station.';
  const parsed = new Date(`${journeyDate}T12:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(journeyDate || '') || Number.isNaN(parsed.getTime()) || localDate(0, parsed) !== journeyDate || journeyDate < today) return 'Choose today or a future travel date.';
  return '';
}

export function ensureFutureDate(dateStr, today = localDate()) {
  if (!dateStr || typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return today;
  }
  return dateStr < today ? today : dateStr;
}
