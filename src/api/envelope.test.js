import test from 'node:test';
import assert from 'node:assert/strict';

import { ApiError, unwrapEnvelope, unwrapPage, toApiError } from './envelope.js';

/** Builds a raw axios-shaped response. */
function response(body, status = 200) {
  return { data: body, status };
}

test('Envelope: a successful response yields its data and message', () => {
  const result = unwrapEnvelope(
    response({
      success: true,
      message: 'Stations retrieved',
      data: [{ code: 'NDLS' }],
      error: null,
      correlationId: 'corr-1',
    })
  );

  assert.deepEqual(result.data, [{ code: 'NDLS' }]);
  assert.equal(result.message, 'Stations retrieved');
  assert.equal(result.correlationId, 'corr-1');
});

test('Envelope: a successful response with null data yields null, not the envelope', () => {
  // client.js returns the whole envelope when data is null. A caller expecting null would then hold
  // an object it has to detect and unwrap again — which is the bug these helpers exist to avoid.
  const result = unwrapEnvelope(
    response({ success: true, message: 'Deleted', data: null, error: null, correlationId: 'c' })
  );

  assert.equal(result.data, null);
});

test('Envelope: a failure throws an ApiError carrying the code', () => {
  assert.throws(
    () =>
      unwrapEnvelope(
        response(
          {
            success: false,
            message: 'Not found',
            data: null,
            error: { code: 'STATION_NOT_FOUND', message: 'No station matched.' },
            correlationId: 'corr-9',
          },
          404
        )
      ),
    (err) => {
      assert.ok(err instanceof ApiError);
      // Branching on the code, never the message: the message is copy and may be reworded.
      assert.equal(err.code, 'STATION_NOT_FOUND');
      assert.equal(err.status, 404);
      // The correlation id is what support needs to trace the request.
      assert.equal(err.correlationId, 'corr-9');
      return true;
    }
  );
});

test('Envelope: a failure with no error object still throws', () => {
  assert.throws(
    () => unwrapEnvelope(response({ success: false, message: 'Bad request', data: null })),
    (err) => err instanceof ApiError && err.code === 'UNKNOWN'
  );
});

test('Envelope: a non-enveloped response passes through unchanged', () => {
  // A 204, a file download or a proxied call is not enveloped. Treating it as one would lose the body.
  const raw = response('plain text', 200);
  const result = unwrapEnvelope(raw);
  assert.equal(result.data, 'plain text');
});

test('Envelope: a null body does not throw', () => {
  const result = unwrapEnvelope({ data: null, status: 204 });
  assert.equal(result.data, null);
});

test('ApiError: retryability reflects whether a retry could plausibly succeed', () => {
  // A validation failure fails identically on retry; a 503 might not.
  assert.equal(new ApiError({ code: 'X', status: 400 }).isRetryable(), false);
  assert.equal(new ApiError({ code: 'X', status: 409 }).isRetryable(), false);
  assert.equal(new ApiError({ code: 'X', status: 503 }).isRetryable(), true);
  assert.equal(new ApiError({ code: 'X', status: 429 }).isRetryable(), true);
  assert.equal(new ApiError({ code: 'X', status: 408 }).isRetryable(), true);
});

test('ApiError: authentication and authorization failures are distinguishable', () => {
  // 401 means sign in again; 403 means signing in again will not help.
  assert.equal(new ApiError({ code: 'X', status: 401 }).isAuthenticationFailure(), true);
  assert.equal(new ApiError({ code: 'X', status: 401 }).isForbidden(), false);
  assert.equal(new ApiError({ code: 'X', status: 403 }).isForbidden(), true);
  assert.equal(new ApiError({ code: 'X', status: 403 }).isAuthenticationFailure(), false);
});

test('ApiError: a network failure is not retryable through the status path', () => {
  const err = new ApiError({ code: 'NETWORK_ERROR', status: null });
  assert.equal(err.isRetryable(), false);
  assert.equal(err.isAuthenticationFailure(), false);
});

test('Page: a populated page is unwrapped', () => {
  const page = unwrapPage({
    content: [{ id: 1 }, { id: 2 }],
    page: 0,
    size: 10,
    totalElements: 2,
    totalPages: 1,
    isLast: true,
  });

  assert.equal(page.items.length, 2);
  assert.equal(page.totalElements, 2);
  assert.equal(page.isLast, true);
});

test('Page: an empty page yields an empty array, not undefined', () => {
  // A caller that assumed content exists would throw on exactly the case it most needs to handle.
  const page = unwrapPage({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, isLast: true });
  assert.deepEqual(page.items, []);
});

test('Page: a malformed page does not throw', () => {
  const page = unwrapPage(null);
  assert.deepEqual(page.items, []);
  assert.equal(page.page, 0);
  assert.equal(page.isLast, true);
});

test('Page: a missing content array yields an empty list', () => {
  assert.deepEqual(unwrapPage({ totalElements: 5 }).items, []);
});

test('ToApiError: an ApiError passes through unchanged', () => {
  const original = new ApiError({ code: 'X', status: 400 });
  assert.equal(toApiError(original), original);
});

test('ToApiError: an axios-style error is converted with its envelope details', () => {
  const converted = toApiError({
    message: 'Request failed with status code 404',
    response: {
      status: 404,
      data: {
        success: false,
        error: { code: 'JOURNEY_NOT_FOUND', message: 'No journey found.' },
        correlationId: 'corr-3',
      },
    },
  });

  assert.ok(converted instanceof ApiError);
  assert.equal(converted.code, 'JOURNEY_NOT_FOUND');
  assert.equal(converted.correlationId, 'corr-3');
});

test('ToApiError: a network failure produces a helpful message', () => {
  // The user needs to know it was the connection, not the server rejecting them.
  const converted = toApiError({ message: 'Network Error' });

  assert.equal(converted.code, 'NETWORK_ERROR');
  assert.equal(converted.status, null);
  assert.match(converted.message, /connection/i);
});

test('ToApiError: a status without an envelope is still classified', () => {
  const converted = toApiError({ message: 'Server Error', response: { status: 500 } });

  assert.equal(converted.code, 'HTTP_500');
  assert.equal(converted.isRetryable(), true);
});
