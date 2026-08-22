import { simulationApiClient } from './client.js';

export const aiCopilotApi = {
  // POST /api/v1/simulations/{simulationId}/ai/incidents/index
  indexIncident: async (simulationId, incident) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/ai/incidents/index`, incident);
  },

  // GET /api/v1/simulations/{simulationId}/ai/incidents/similar?query={query}&limit={limit}
  findSimilarIncidents: async (simulationId, query, limit = 5) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/ai/incidents/similar`, {
      params: { query, limit }
    });
  },

  // POST /api/v1/simulations/{simulationId}/ai/recommend
  getRecommendation: async (simulationId, conflictPayload) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/ai/recommend`, conflictPayload);
  },

  // POST /api/v1/simulations/{simulationId}/ai/autopilot/evaluate
  evaluateAutopilot: async (simulationId, evaluatePayload) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/ai/autopilot/evaluate`, evaluatePayload);
  }
};

export default aiCopilotApi;
