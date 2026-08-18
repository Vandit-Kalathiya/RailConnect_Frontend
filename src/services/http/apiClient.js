export class ApiError extends Error {
  constructor(message, code = 'GENERIC_ERROR', status = 400, correlationId = '', fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.correlationId = correlationId || `corr-${Math.random().toString(36).substring(2, 9)}`;
    this.fieldErrors = fieldErrors;
  }
}

export const generateCorrelationId = () => {
  return `rc-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
};

export async function simulateApiCall(data, delayMs = 250, shouldFail = false, failureMsg = 'API request failed') {
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  if (shouldFail) {
    throw new ApiError(failureMsg, 'SERVICE_UNAVAILABLE', 503, generateCorrelationId());
  }

  return {
    success: true,
    data,
    message: 'Operation completed successfully',
    timestamp: new Date().toISOString(),
    correlationId: generateCorrelationId()
  };
}
