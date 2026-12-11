/**
 * JourneyTimeline.
 *
 * Renders the smart journey timeline and any disruption banner. The presentation decisions live in
 * `timelineViewModel`, which is unit-tested; this component is the rendering layer.
 *
 * Two things it deliberately does:
 *
 *   - **Marks a provisional time as provisional.** An ESTIMATED arrival rendered like an observed
 *     one is how a passenger misses a train.
 *   - **Shows a disruption's age.** "Delayed 40 minutes" with no timestamp is unactionable: the
 *     passenger cannot tell whether it still applies.
 */

import DataFreshnessBadge from '../../components/common/DataFreshnessBadge.jsx';
import { Loading, Empty, ErrorState } from '../../components/common/DataStates.jsx';
import { buildDisruptionBanner, buildTimelineView } from './timelineViewModel.js';

/** Formats an ISO timestamp for display, returning null when there is nothing to show. */
function formatTime(value) {
  if (!value) return null;
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

/** One milestone row. */
function TimelineRow({ item, isLast }) {
  return (
    <li className="relative flex gap-3 pb-4">
      {/* The connector is decorative; the list semantics carry the structure. */}
      {!isLast && (
        <span className="absolute left-[5px] top-3 h-full w-px bg-slate-200" aria-hidden="true" />
      )}
      <span
        className={`mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full ${
          item.provisional ? 'bg-amber-400' : 'bg-emerald-500'
        }`}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-medium text-slate-800">{item.label}</span>
          {item.occurredAt && (
            <span className="text-xs text-slate-500">{formatTime(item.occurredAt)}</span>
          )}
          {/* A provisional time is labelled, not merely coloured. */}
          {item.provisional && (
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900">
              {item.timeKindLabel}
            </span>
          )}
        </div>
        {item.description && <p className="mt-0.5 text-xs text-slate-600">{item.description}</p>}
        {(item.stationCode || item.platform) && (
          <p className="mt-0.5 text-xs text-slate-500">
            {item.stationCode}
            {item.platform ? ` · Platform ${item.platform}` : ''}
          </p>
        )}
      </div>
    </li>
  );
}

/** The disruption banner. Rendered only when there is a disruption to report. */
function DisruptionBanner({ disruption }) {
  if (!disruption) return null;

  const tone = disruption.urgent
    ? 'border-red-300 bg-red-50 text-red-900'
    : 'border-amber-300 bg-amber-50 text-amber-900';

  return (
    <div className={`mb-4 rounded-lg border p-3 ${tone}`} role="alert">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">{disruption.type.replace(/_/g, ' ')}</span>
        {/* The age is shown because an untimed disruption cannot be judged current. */}
        <DataFreshnessBadge asOf={disruption.asOf} domain="liveStatus" source="disruption engine" />
      </div>
      {disruption.description && <p className="mt-1 text-xs">{disruption.description}</p>}
      {!disruption.isTimed && (
        <p className="mt-1 text-[11px] opacity-80">
          We could not determine when this was last updated.
        </p>
      )}
    </div>
  );
}

/**
 * @param {object} props
 * @param {Array} [props.items] raw timeline items from the API
 * @param {object} [props.disruption] the disruption fact from the journey context
 * @param {boolean} [props.loading]
 * @param {object} [props.error] an ApiError, when the request failed
 * @param {Function} [props.onRetry]
 */
export default function JourneyTimeline({ items, disruption, loading, error, onRetry }) {
  if (loading) return <Loading message="Loading your journey…" />;

  if (error) {
    return (
      <ErrorState
        title="We could not load your journey"
        message={error.message}
        correlationId={error.correlationId}
        onRetry={onRetry}
      />
    );
  }

  const timeline = buildTimelineView(items);
  const banner = buildDisruptionBanner(disruption);

  if (timeline.length === 0 && !banner) {
    // Distinguished from an error: the request succeeded and there is genuinely nothing yet.
    return <Empty title="No journey updates yet" message="Updates will appear here as your journey progresses." />;
  }

  return (
    <section aria-label="Journey timeline">
      <DisruptionBanner disruption={banner} />
      <ol className="list-none p-0">
        {timeline.map((item, index) => (
          <TimelineRow key={`${item.milestone}-${index}`} item={item} isLast={index === timeline.length - 1} />
        ))}
      </ol>
    </section>
  );
}
