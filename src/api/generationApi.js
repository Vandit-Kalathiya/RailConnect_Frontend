import { simulationApiClient } from './client.js';

export const generationApi = {
  // POST /api/v1/simulations/{id}/generate
  runGeneration: async (simulationId, { horizonDays = 7, mode = 'ON', seed = 42 } = {}) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/generate`, {
      horizonDays,
      mode,
      seed
    });
  }
};

export default generationApi;
