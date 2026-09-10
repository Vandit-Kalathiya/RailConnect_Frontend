/**
 * Operations & Admin Command Suite API Service
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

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
