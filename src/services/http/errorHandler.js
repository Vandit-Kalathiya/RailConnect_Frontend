/**
 * Standardized API Error Class & Error Parsing Utilities
 * Maps directly to the backend ApiError envelope defined in Section 2 of API_INTEGRATION_GUIDE.md
 */

import { ERROR_CODES } from '../../config/constants.js';

export class ApiError extends Error {
  /**
   * @param {string} message - Human-readable error message
   * @param {string} [code] - Machine code (e.g. UNAUTHORIZED, VALIDATION_FAILED)
   * @param {number} [status] - HTTP status code
   * @param {string} [correlationId] - Tracing UUID
   * @param {Array<string>} [details] - Detailed validation or sub-error strings
   * @param {Object} [rawResponse] - Original Axios error or backend payload
   */
  constructor(
    message = 'An unexpected error occurred',
    code = ERROR_CODES.INTERNAL_ERROR,
    status = 500,
    correlationId = '',
    details = [],
    rawResponse = null
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.correlationId = correlationId || `rc-err-${Date.now().toString(36)}`;
    this.details = details;
    this.rawResponse = rawResponse;
  }

  /**
   * Check if error is an authentication error (401)
   */
  get isUnauthorized() {
    return this.status === 401 || this.code === ERROR_CODES.UNAUTHORIZED;
  }

  /**
   * Check if error is a forbidden/permission error (403)
   */
  get isForbidden() {
    return this.status === 403 || this.code === ERROR_CODES.FORBIDDEN;
  }

  /**
   * Check if error is validation error (400)
   */
  get isValidation() {
    return this.status === 400 || this.code === ERROR_CODES.VALIDATION_FAILED;
  }

  /**
   * Check if resource was not found (404)
   */
  get isNotFound() {
    return this.status === 404 || this.code === ERROR_CODES.RESOURCE_NOT_FOUND;
  }

  /**
   * Check if rate limited (429)
   */
  get isRateLimited() {
    return this.status === 429 || this.code === ERROR_CODES.RATE_LIMIT_EXCEEDED;
  }

  /**
   * Get first detailed validation message if present
   */
  get firstDetail() {
    return this.details && this.details.length > 0 ? this.details[0] : this.message;
  }
}

/**
 * Parses any Axios error or caught exception into a normalized ApiError
 * @param {any} error
 * @returns {ApiError}
 */
export function normalizeApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  // Client AuthGuard unauthenticated suppression
  if (error?.isAuthGuard) {
    return new ApiError(
      error.message || 'User is not authenticated.',
      ERROR_CODES.UNAUTHORIZED,
      401,
      '',
      ['Unauthenticated request suppressed by client AuthGuard'],
      null
    );
  }

  // Axios error with response envelope from backend
  if (error && error.response) {
    const status = error.response.status;
    const body = error.response.data;

    if (body && typeof body === 'object') {
      const errorObj = body.error || {};
      const message = errorObj.message || body.message || error.message || 'Request failed';
      const code = errorObj.code || (status === 401 ? ERROR_CODES.UNAUTHORIZED : status === 403 ? ERROR_CODES.FORBIDDEN : ERROR_CODES.INTERNAL_ERROR);
      const details = Array.isArray(errorObj.details) ? errorObj.details : [];
      const correlationId = body.correlationId || error.response.headers?.['x-correlation-id'] || '';

      return new ApiError(message, code, status, correlationId, details, error.response);
    }

    return new ApiError(
      `HTTP Error ${status}: ${error.response.statusText || 'Unknown'}`,
      `HTTP_${status}`,
      status,
      error.response.headers?.['x-correlation-id'] || '',
      [],
      error.response
    );
  }

  // Network / Connection Error
  if (error && error.request) {
    return new ApiError(
      'Unable to connect to RailConnect servers. Please check your network connection.',
      ERROR_CODES.NETWORK_ERROR,
      0,
      '',
      ['Network timeout or backend gateway unreachable']
    );
  }

  return new ApiError(
    error?.message || 'An unexpected client error occurred',
    ERROR_CODES.INTERNAL_ERROR,
    500
  );
}

export default ApiError;
