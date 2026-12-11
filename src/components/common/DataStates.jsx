/**
 * Standard data states.
 *
 * Every data-driven view has five possible states, and the distinctions matter:
 *
 *   Loading      the request is in flight
 *   Empty        the request succeeded and there is genuinely nothing
 *   Error        the request failed and can be retried
 *   Unavailable  a dependency is down; retrying immediately will not help
 *   Partial      some data loaded and some did not
 *
 * Empty and Error are separate because they call for different user action: one means "there is
 * nothing here", the other "something broke, try again". Collapsing them into a single "Something
 * went wrong" is the common shortcut, and it leaves the user unable to tell whether to retry or to
 * stop looking. Unavailable is separate from Error for the same reason: retrying a down dependency
 * in a loop is worse than telling the user to come back later.
 *
 * Each component is presentational; deciding which state applies belongs to the calling view.
 */


/** Shared shell so all five states have consistent spacing and centring. */
function StateShell({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'text-slate-600',
    error: 'text-red-700',
    warning: 'text-amber-800',
  };
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center ${tones[tone]}`}
      role="status"
    >
      {children}
    </div>
  );
}

/** The request is in flight. */
export function Loading({ message = 'Loading…' }) {
  return (
    <StateShell>
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600"
        aria-hidden="true"
      />
      <p className="text-sm">{message}</p>
    </StateShell>
  );
}

/** The request succeeded and there is nothing to show. */
export function Empty({ title = 'Nothing to show', message, action }) {
  return (
    <StateShell>
      <p className="text-sm font-medium">{title}</p>
      {message && <p className="text-xs text-slate-500">{message}</p>}
      {action}
    </StateShell>
  );
}

/**
 * The request failed and can be retried.
 *
 * The correlation id is shown when available: it is what support needs to trace the request, and
 * hiding it makes every report of a failure start with "which request?".
 */
export function ErrorState({ title = 'Something went wrong', message, correlationId, onRetry }) {
  return (
    <StateShell tone="error">
      <p className="text-sm font-medium">{title}</p>
      {message && <p className="text-xs">{message}</p>}
      {correlationId && (
        <p className="text-[11px] text-slate-500">Reference: {correlationId}</p>
      )}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 rounded border border-red-300 bg-white px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          Try again
        </button>
      )}
    </StateShell>
  );
}

/**
 * A dependency is unavailable.
 *
 * Deliberately offers no retry button: when a downstream service is down, an immediate retry is very
 * unlikely to succeed, and a button that does nothing useful trains the user to ignore it.
 */
export function Unavailable({ title = 'Temporarily unavailable', message, retryAfterSeconds }) {
  return (
    <StateShell tone="warning">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs">
        {message || 'This information is temporarily unavailable. Please try again later.'}
      </p>
      {retryAfterSeconds ? (
        <p className="text-[11px] opacity-80">Try again in about {retryAfterSeconds} seconds.</p>
      ) : null}
    </StateShell>
  );
}

/**
 * Some data loaded and some did not.
 *
 * Stated explicitly rather than hidden: showing the part that worked without saying the rest is
 * missing presents a partial picture as a complete one, and the user has no way to know what is
 * absent.
 */
export function Partial({ loadedCount, totalCount, message }) {
  const detail =
    typeof loadedCount === 'number' && typeof totalCount === 'number'
      ? `${loadedCount} of ${totalCount} items loaded.`
      : null;

  return (
    <div
      className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900"
      role="status"
    >
      <span className="font-medium">Some data could not be loaded. </span>
      {detail ? <span>{detail} </span> : null}
      {message ? <span>{message}</span> : null}
    </div>
  );
}

export default { Loading, Empty, ErrorState, Unavailable, Partial };
