/**
 * Staff intelligence dashboard view model.
 *
 * Three rules, each mirroring something the backend enforces:
 *
 *   1. **A stale metric is not shown as current.** A "42 delayed trains" reading from six hours ago
 *      looks identical on screen to a live one, and an operator acting on it is worse served than one
 *      who sees the age.
 *   2. **Server text is rendered as text.** The AI narrative arrives as a string; it is never
 *      interpreted as markup.
 *   3. **A narrative citing unsupplied figures is withheld, not shown with a caveat.** An operator
 *      cannot tell which parts of a fluent paragraph are grounded, so the whole response is dropped.
 */

/** Metric freshness states the backend reports. */
export const METRIC_FRESHNESS = {
  FRESH: 'FRESH',
  STALE: 'STALE',
  UNCATALOGUED: 'UNCATALOGUED',
  UNKNOWN: 'UNKNOWN',
};

/** Formats metric units. */
export function formatMetricValue(value, unit) {
  if (value === null || value === undefined) return '—';
  const number = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (Number.isNaN(number)) return '—';

  switch (unit) {
    case 'CURRENCY_INR':
      return `₹${number.toLocaleString('en-IN')}`;
    case 'PERCENTAGE':
      // The backend may store a rate as 0.87 or as 87. Distinguishing them by magnitude is safe
      // here because a rate above 1 is not a valid percentage.
      return `${(number <= 1 ? number * 100 : number).toFixed(number <= 1 ? 0 : 1)}%`;
    case 'MINUTES':
      return `${number.toLocaleString('en-IN')} min`;
    case 'COUNT':
      return number.toLocaleString('en-IN');
    default:
      return number.toLocaleString('en-IN');
  }
}

/**
 * The presentation of a freshness state.
 *
 * Stale and uncatalogued are visually distinct from fresh: a number with no defined meaning or an
 * unknown age must not sit in the same visual class as a current one.
 */
export function freshnessPresentation(freshness) {
  switch (freshness) {
    case METRIC_FRESHNESS.FRESH:
      return { freshness, label: 'Current', tone: 'positive' };
    case METRIC_FRESHNESS.STALE:
      return { freshness, label: 'Stale', tone: 'warning' };
    case METRIC_FRESHNESS.UNCATALOGUED:
      return { freshness, label: 'Undefined metric', tone: 'neutral' };
    default:
      return { freshness: METRIC_FRESHNESS.UNKNOWN, label: 'Age unknown', tone: 'neutral' };
  }
}

/** Formats an age duration for display. */
export function formatMetricAge(ageSeconds) {
  if (ageSeconds === null || ageSeconds === undefined) return null;
  if (ageSeconds < 60) return 'just now';
  const minutes = Math.floor(ageSeconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/**
 * Builds KPI cards from the metric views.
 *
 * A stale metric keeps its card rather than being hidden — hiding it would leave the operator
 * wondering why a KPI vanished — but it is marked so it cannot be mistaken for current.
 */
export function buildMetricCards(metricViews) {
  if (!metricViews || typeof metricViews !== 'object') return [];

  return Object.values(metricViews).map((metric) => {
    const presentation = freshnessPresentation(metric.freshness);
    return {
      metricId: metric.metricId,
      label: metric.label || metric.metricId,
      valueLabel: formatMetricValue(metric.value, metric.unit),
      unit: metric.unit || null,
      owner: metric.owner || null,
      ageLabel: formatMetricAge(metric.ageSeconds),
      snapshotAsOf: metric.snapshotAsOf || null,
      ...presentation,
      // The single flag a view uses to decide whether to caveat the number.
      isCurrent: metric.freshness === METRIC_FRESHNESS.FRESH,
    };
  });
}

/**
 * Prepares an AI narrative for display.
 *
 * Returns `withheld: true` with a reason when the narrative cites figures that were not supplied.
 * The caller must render the reason, never the narrative — an operator cannot tell which parts of a
 * fluent paragraph are grounded, so a partially-trusted narrative is not shown at all.
 *
 * The text is returned as a plain string. The backend validates its content; the UI's job is to
 * never interpret it as markup.
 */
export function buildNarrativeView(narrative, validation) {
  if (!narrative) {
    return { text: null, withheld: false, reason: null, isAvailable: false };
  }

  if (validation && validation.valid === false) {
    return {
      text: null,
      withheld: true,
      reason:
        validation.message ||
        'This summary cited figures that were not supplied, so it has been withheld.',
      unsubstantiated: Array.isArray(validation.unsubstantiated) ? validation.unsubstantiated : [],
      isAvailable: false,
    };
  }

  return { text: String(narrative), withheld: false, reason: null, isAvailable: true };
}

/**
 * Formats a bounded reporting window for display.
 *
 * States when the window was clamped, so an operator asking for a year understands why they are
 * seeing 90 days rather than assuming data is missing.
 */
export function describeWindow(bounds) {
  if (!bounds) return null;

  const from = bounds.from ? new Date(bounds.from).toLocaleDateString() : null;
  const to = bounds.to ? new Date(bounds.to).toLocaleDateString() : null;
  const range = from && to ? `${from} – ${to}` : null;

  return {
    range,
    clamped: Boolean(bounds.clamped),
    note: bounds.clamped
      ? 'The reporting window was limited to the most recent 90 days.'
      : null,
  };
}

export default {
  METRIC_FRESHNESS,
  formatMetricValue,
  freshnessPresentation,
  formatMetricAge,
  buildMetricCards,
  buildNarrativeView,
  describeWindow,
};
