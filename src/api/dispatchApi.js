import { simulationApiClient } from './client.js';

export const dispatchApi = {
  // POST /api/v1/simulations/{simulationId}/dispatch/hold
  holdTrain: async (simulationId, { trainOperationId, holdDurationSeconds = 300, reason = 'Operator hold', actor = 'OPERATOR' }) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/dispatch/hold`, {
      trainOperationId,
      holdDurationSeconds,
      reason,
      actor
    });
  },

  // POST /api/v1/simulations/{simulationId}/dispatch/release
  releaseTrain: async (simulationId, { trainOperationId, reason = 'Operator release', actor = 'OPERATOR' }) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/dispatch/release`, {
      trainOperationId,
      reason,
      actor
    });
  },

  // POST /api/v1/simulations/{simulationId}/dispatch/platform
  assignPlatform: async (simulationId, { trainOperationId, platformId, reason = 'Manual platform assignment', actor = 'OPERATOR' }) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/dispatch/platform`, {
      trainOperationId,
      platformId,
      reason,
      actor
    });
  },

  // POST /api/v1/simulations/{simulationId}/dispatch/priority
  changePriority: async (simulationId, { trainOperationId, newPriority, reason = 'Manual priority change', actor = 'OPERATOR' }) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/dispatch/priority`, {
      trainOperationId,
      newPriority: Number(newPriority),
      reason,
      actor
    });
  },

  // POST /api/v1/simulations/{simulationId}/dispatch/delay
  injectDelay: async (simulationId, { trainOperationId, delayMinutes, cause = 'MANUAL_INJECTION', actor = 'OPERATOR' }) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/dispatch/delay`, {
      trainOperationId,
      delayMinutes: Number(delayMinutes),
      cause,
      actor
    });
  },

  // GET /api/v1/simulations/{simulationId}/dispatch/decisions
  getDecisions: async (simulationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/dispatch/decisions`);
  }
};

export default dispatchApi;
