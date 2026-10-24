import { simulationApiClient } from './client.js';

export const trainOpsApi = {
  // GET /api/v1/simulations/{simulationId}/trains
  listTrains: async (simulationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/trains`);
  },

  // GET /api/v1/simulations/{simulationId}/trains/live
  listLiveTrains: async (simulationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/trains/live`);
  },

  // GET /api/v1/simulations/{simulationId}/trains/{operationId}
  getLiveTrain: async (simulationId, operationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/trains/${operationId}`);
  },

  // GET /api/v1/simulations/{simulationId}/trains/{operationId}/stops
  getStops: async (simulationId, operationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/trains/${operationId}/stops`);
  },

  // GET /api/v1/simulations/{simulationId}/trains/{operationId}/delays
  getDelays: async (simulationId, operationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/trains/${operationId}/delays`);
  },

  // GET /api/v1/simulations/{simulationId}/stations/{stationCodeOrId}/display-board
  getStationDisplayBoard: async (simulationId, stationCodeOrId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/stations/${stationCodeOrId}/display-board`);
  },

  // GET /api/v1/simulations/{simulationId}/trains/{operationId}/eta
  getTrainEta: async (simulationId, operationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/trains/${operationId}/eta`);
  },

  // GET /api/v1/simulations/{simulationId}/trains/{operationId}/inventory
  getTrainInventory: async (simulationId, operationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/trains/${operationId}/inventory`);
  },

  // GET /api/v1/simulations/{simulationId}/coaches/{coachId}/seats
  getCoachSeats: async (simulationId, coachId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/coaches/${coachId}/seats`);
  },

  // GET /api/v1/simulations/{simulationId}/alerts
  getRecentAlerts: async (simulationId) => {
    return simulationApiClient.get(`/api/v1/simulations/${simulationId}/alerts`);
  },

  // POST /api/v1/simulations/{simulationId}/trains/schedule
  scheduleTrain: async (simulationId, payload) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/trains/schedule`, payload);
  },

  // POST /api/v1/simulations/{simulationId}/trains/deploy-adhoc
  deployAdhocTrain: async (simulationId, payload) => {
    return simulationApiClient.post(`/api/v1/simulations/${simulationId}/trains/deploy-adhoc`, payload);
  }
};

export default trainOpsApi;
