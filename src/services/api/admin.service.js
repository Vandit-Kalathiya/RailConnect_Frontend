/**
 * Operations & Admin Command Suite API Service
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { DEFAULT_RAKE_TEMPLATES } from '../../types/railconnect.js';

export const adminService = {
  async getDashboardKPIs() {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.DASHBOARD));
  },

  async getKPIs() {
    return this.getDashboardKPIs();
  },

  async getTrains() {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.SEARCH, { params: { origin: 'ALL', destination: 'ALL' } }));
  },

  /**
   * Fetch Standard Rake Templates for Train Provisioning
   * GET /api/v1/trains/rake-templates
   */
  async getRakeTemplates() {
    try {
      const res = await executeRequest(() => apiClient.get('/api/v1/trains/rake-templates'));
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.data)) return res.data;
    } catch (err) {
      console.warn('Backend rake-templates fetch fallback', err);
    }
    return DEFAULT_RAKE_TEMPLATES;
  },

  /**
   * Submit Complete Train Creation with Rake Template & Rolling Stock
   * POST /api/v1/trains/full
   * @param {import('../../types/railconnect.js').CreateFullTrainRequest} payload
   */
  async createFullTrain(payload) {
    return executeRequest(() => apiClient.post('/api/v1/trains/full', payload));
  },

  async createTrain(trainData) {
    return executeRequest(() => apiClient.post('/api/v1/trains', trainData));
  },

  async getRefundQueue() {
    return executeRequest(() => apiClient.get('/api/v1/payments/refunds/queue')).catch(() => []);
  },

  async approveRefund(refundId) {
    return executeRequest(() => apiClient.post(`/api/v1/payments/refunds/${refundId}/approve`));
  },

  async getFraudAlerts() {
    return executeRequest(() => apiClient.get('/api/v1/analytics/fraud/alerts')).catch(() => []);
  }
};

export default adminService;
