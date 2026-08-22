import { simulationApiClient } from './client.js';

export const analyticsApi = {
  // GET /api/v1/simulations/{id}/analytics/otp
  getOTPMetrics: async (simulationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/analytics/otp`);
  },

  // GET /api/v1/simulations/{id}/analytics/energy
  getEnergyMetrics: async (simulationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/analytics/energy`);
  },

  // GET /api/v1/simulations/{id}/analytics/post-mortem
  getPostMortemReport: async (simulationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/analytics/post-mortem`);
  },

  // POST /api/v1/simulations/compare
  compareScenarios: async (baselineSimulationId, comparisonSimulationId) => {
    return simulationApiClient.post('/api/v1/simulations/compare', {
      baselineSimulationId,
      comparisonSimulationId
    });
  }
};

export default analyticsApi;
