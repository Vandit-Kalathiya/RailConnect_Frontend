import { simulationApiClient } from './client.js';

export const simulationApi = {
  // GET /api/v1/simulations
  listSimulations: async () => {
    return simulationApiClient.get('/api/v1/simulations');
  },

  // GET /api/v1/simulations/{id}
  getSimulation: async (id) => {
    return simulationApiClient.get(`/api/v1/simulations/${id}`);
  },

  // POST /api/v1/simulations
  createSimulation: async (data) => {
    return simulationApiClient.post('/api/v1/simulations', {
      name: data.name || 'Simulation Run',
      clockMode: data.clockMode || 'REAL_TIME',
      speedFactor: data.speedFactor || 1.0,
      seed: data.seed || 42
    });
  },

  // POST /api/v1/simulations/{id}/start
  startSimulation: async (id, options = {}) => {
    return simulationApiClient.post(`/api/v1/simulations/${id}/start`, {
      startTime: options.startTime || new Date().toISOString(),
      speedFactor: options.speedFactor || 1.0
    });
  },

  // POST /api/v1/simulations/{id}/pause
  pauseSimulation: async (id) => {
    return simulationApiClient.post(`/api/v1/simulations/${id}/pause`);
  },

  // POST /api/v1/simulations/{id}/resume
  resumeSimulation: async (id) => {
    return simulationApiClient.post(`/api/v1/simulations/${id}/resume`);
  },

  // POST /api/v1/simulations/{id}/stop
  stopSimulation: async (id) => {
    return simulationApiClient.post(`/api/v1/simulations/${id}/stop`);
  },

  // POST /api/v1/simulations/{id}/speed
  setSpeed: async (id, speedFactor) => {
    return simulationApiClient.post(`/api/v1/simulations/${id}/speed`, {
      speedFactor: Number(speedFactor)
    });
  },

  // POST /api/v1/simulations/{id}/generate
  generateTrains: async (id, { horizonDays = 7, mode = 'ON', seed = 42 } = {}) => {
    return simulationApiClient.post(`/api/v1/simulations/${id}/generate`, {
      horizonDays,
      mode,
      seed
    });
  },

  // POST /api/v1/simulations/{id}/trains/schedule
  scheduleTrainInSimulation: async (id, payload) => {
    return simulationApiClient.post(`/api/v1/simulations/${id}/trains/schedule`, {
      trainNumber: payload.trainNumber,
      journeyDate: payload.journeyDate || new Date().toISOString().split('T')[0],
      priority: payload.priority !== undefined ? Number(payload.priority) : 2,
      autoStartIfPast: payload.autoStartIfPast !== undefined ? Boolean(payload.autoStartIfPast) : true,
      departureTimeOverride: payload.departureTimeOverride || undefined
    });
  },

  // GET /api/v1/simulations/{id}/trains/live
  getLiveTrains: async (id) => {
    return simulationApiClient.get(`/api/v1/simulations/${id}/trains/live`);
  },

  // POST /api/v1/simulations/{id}/trains/deploy-adhoc
  deployAdhocTrain: async (id, payload) => {
    return simulationApiClient.post(`/api/v1/simulations/${id}/trains/deploy-adhoc`, {
      trainNumber: payload.trainNumber || '09001',
      trainName: payload.trainName || 'Festival Special Superfast',
      trainType: payload.trainType || 'SPECIAL',
      sourceStationCode: payload.sourceStationCode || 'MMCT',
      destinationStationCode: payload.destinationStationCode || 'NDLS',
      priority: payload.priority !== undefined ? Number(payload.priority) : 2,
      intermediateStops: payload.intermediateStops || ['ST', 'BRC', 'RTM', 'KOTA']
    });
  }
};

export default simulationApi;
