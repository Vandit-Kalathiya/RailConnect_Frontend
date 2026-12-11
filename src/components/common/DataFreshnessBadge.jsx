/**
 * DataFreshnessBadge.
 *
 * Shows how old a value is, next to the value. The point is not decoration: a disruption or
 * availability figure from hours ago looks the same as a current one, and a user acting on a stale
 * reading is worse served than one who can see the age.
 *
 * `UNKNOWN` is rendered as its own state and never as fresh — if the age cannot be determined, the
 * badge says so rather than implying currency.
 */

import { FRESHNESS, formatAsOf, resolveFreshness } from '../../utils/freshness.js';

const STYLES = {
  [FRESHNESS.LIVE]: {
    container: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-500 animate-pulse',
    label: 'Live',
  },
  [FRESHNESS.CACHED]: {
    container: 'border-sky-200 bg-sky-50 text-sky-800',
    dot: 'bg-sky-500',
    label: 'Cached',
  },
  [FRESHNESS.STALE]: {
    container: 'border-amber-300 bg-amber-50 text-amber-900',
    dot: 'bg-amber-500',
    label: 'Stale',
  },
  [FRESHNESS.UNKNOWN]: {
    container: 'border-slate-300 bg-slate-100 text-slate-700',
    dot: 'bg-slate-400',
    label: 'Freshness unknown',
  },
};

/**
 * @param {object} props
 * @param {string|number|Date} [props.asOf] when the value was observed
 * @param {boolean} [props.isLive] whether a realtime stream is feeding this value
 * @param {string} [props.domain] which staleness threshold applies
 * @param {string} [props.freshness] an explicit state, overriding derivation
 * @param {string} [props.source] the originating system, shown on hover
 * @param {boolean} [props.compact] render only the dot and label, without the time
 */
export default function DataFreshnessBadge({
  asOf,
  isLive = false,
  domain = 'default',
  freshness,
  source,
  compact = false,
}) {
  const state = freshness || resolveFreshness({ asOf, isLive, domain });
  const style = STYLES[state] || STYLES[FRESHNESS.UNKNOWN];
  const time = formatAsOf(asOf);

  // The accessible name states the freshness in words, so the badge is not conveyed by colour alone.
  const description = buildDescription(state, time, source);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${style.container}`}
      role="status"
      aria-label={description}
      title={description}
      data-freshness={state}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      <span>{style.label}</span>
      {!compact && time && state !== FRESHNESS.UNKNOWN && (
        <span className="text-[11px] opacity-80">· {time}</span>
      )}
    </span>
  );
}

/** Builds the human-readable description used for the accessible name and the tooltip. */
export function buildDescription(state, time, source) {
  const sourceText = source ? ` from ${source}` : '';
  switch (state) {
    case FRESHNESS.LIVE:
      return `Live data${sourceText}, updating in real time`;
    case FRESHNESS.CACHED:
      return time ? `Data${sourceText}, last updated at ${time}` : `Data${sourceText}, recently updated`;
    case FRESHNESS.STALE:
      return time
        ? `Data${sourceText}, last updated at ${time}. This may be out of date.`
        : `Data${sourceText}, which may be out of date.`;
    default:
      return `The age of this data${sourceText} could not be determined.`;
  }
}
