/**
 * Typed API envelope helpers.
 *
 * Every backend response is wrapped:
 *
 *   { success, message, data, error: { code, message } | null, timestamp, correlationId }
 *
 * Two rules live here, in one place, rather than in every caller:
 *
 *   1. Branch on `error.code`, never on the human-readable `message`. The message is copy and may be
 *      reworded or localised; the code is the contract.
 *   2. Keep `correlationId` with a failure. It is the only thing support can use to trace a request,
 *      and a caller that discards it makes every report start with "which request?".
 *
 * `client.js` already unwraps `data` for the success path. That interceptor returns the whole
 * envelope when `data` is null, which is why these helpers exist: a caller receiving a successful
 * response with no payload should get `null`, not an envelope it then has to detect and unwrap
 * again.
 */

/** An error carrying the backend's code and correlation id, so callers never parse a message. */
export class ApiError extends Error {
  constructor({ code, message, status, correlationId }) {
    super(message || 'The request failed.');
    this.name = 'ApiError';
    this.code = code || 'UNKNOWN';
    this.status = status ?? null;
    this.correlationId = correlationId ?? null;
  }

  /**
   * Whether retrying could plausibly succeed.
   *
   * A validation failure or a business-rule conflict will fail identically on retry; a timeout or a
   * 5xx might not. Retrying the former wastes the user's time and hides the real message.
   */
  isRetryable() {
    if (this.status === null) return false;
    return this.status === 408 || this.status === 429 || this.status >= 500;
  }

  /** Whether the user needs to sign in again. */
  isAuthenticationFailure() {
    return this.status === 401;
  }

  /** Whether the user is signed in but not permitted. Retrying will not change this. */
  isForbidden() {
    return this.status === 403;
  }
}

/**
 * Reads the envelope from a raw axios response.
 *
 * @param {object} response an axios response, before any interceptor unwrapping
 * @returns {{ data: any, message: string, correlationId: string|null }}
 * @throws {ApiError} when the backend reports failure
 */
export function unwrapEnvelope(response) {
  const envelope = response?.data;

  // Not every response is enveloped: a 204, a file download, or a proxied third-party call is not.
  // Passing those through unchanged is correct; treating them as envelopes would lose the body.
  if (!envelope || typeof envelope !== 'object' || !('success' in envelope)) {
    return { data: envelope ?? null, message: '', correlationId: null };
  }

  if (envelope.success === false || envelope.error) {
    throw new ApiError({
      code: envelope.error?.code || 'UNKNOWN',
      message: envelope.error?.message || envelope.message,
      status: response.status,
      correlationId: envelope.correlationId,
    });
  }

  return {
    data: envelope.data ?? null,
    message: envelope.message ?? '',
    correlationId: envelope.correlationId ?? null,
  };
}

/**
 * Extracts the page from a `PageResponse<T>` payload.
 *
 * The backend's paged shape is unwrapped defensively: a caller that assumed `content` exists would
 * throw on the empty page, which is precisely the case it most needs to handle.
 *
 * @returns {{ items: any[], page: number, size: number, totalElements: number, totalPages: number, isLast: boolean }}
 */
export function unwrapPage(payload) {
  const p = payload ?? {};
  const items = Array.isArray(p.content) ? p.content : [];
  return {
    items,
    page: typeof p.page === 'number' ? p.page : 0,
    size: typeof p.size === 'number' ? p.size : items.length,
    totalElements: typeof p.totalElements === 'number' ? p.totalElements : items.length,
    totalPages: typeof p.totalPages === 'number' ? p.totalPages : 1,
    isLast: typeof p.isLast === 'boolean' ? p.isLast : true,
  };
}

/**
 * Converts any thrown value into an ApiError.
 *
 * Used at the boundary so a caller never has to handle both an axios error and an ApiError.
 */
export function toApiError(error) {
  if (error instanceof ApiError) return error;

  const envelope = error?.response?.data;
  if (envelope && typeof envelope === 'object' && ('error' in envelope || 'success' in envelope)) {
    return new ApiError({
      code: envelope.error?.code || 'UNKNOWN',
      message: envelope.error?.message || envelope.message || error.message,
      status: error.response?.status,
      correlationId: envelope.correlationId,
    });
  }

  const status = error?.response?.status ?? null;
  return new ApiError({
    code: status ? `HTTP_${status}` : 'NETWORK_ERROR',
    message:
      status === null
        ? 'The server could not be reached. Check your connection and try again.'
        : error?.message,
    status,
    correlationId: null,
  });
}

export default { ApiError, unwrapEnvelope, unwrapPage, toApiError };
