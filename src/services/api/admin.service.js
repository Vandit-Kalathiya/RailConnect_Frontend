/**
 * Operations & Admin Command Suite API Service
 */

import { ADMIN_KPIS, MOCK_TRAINS } from '../../data/mockData.js';
import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

let adminTrains = [...MOCK_TRAINS];

const REFUND_QUEUE = [
  { id: 'REF-891023', pnr: '6619024810', passenger: 'Amit Verma', amount: 2660, method: 'UPI', status: 'PENDING', requestedAt: '12 mins ago', slaStatus: 'ON_TRACK' },
  { id: 'REF-891024', pnr: '7829104812', passenger: 'Neha Patel', amount: 1420, method: 'CARD', status: 'PROCESSING', requestedAt: '45 mins ago', slaStatus: 'ON_TRACK' },
  { id: 'REF-891025', pnr: '9920194811', passenger: 'Rajesh Nair', amount: 3840, method: 'NET_BANKING', status: 'FAILED', requestedAt: '3 hours ago', slaStatus: 'BREACH_RISK' },
  { id: 'REF-891026', pnr: '1209384729', passenger: 'Sunita Rao', amount: 890, method: 'UPI', status: 'SETTLED', requestedAt: 'Yesterday', slaStatus: 'COMPLETED' }
];

const FRAUD_ALERTS = [
  { id: 'FRD-1', score: 87, pnr: '8491029312', severity: 'HIGH', reason: 'High velocity automated Tatkal booking (3 bookings in 4 seconds from single IP)', time: '8 mins ago', user: 'bot_agent_99@gmail.com' },
  { id: 'FRD-2', score: 64, pnr: '9018247192', severity: 'MEDIUM', reason: 'Multiple card chargeback attempts detected across 3 distinct cards', time: '1 hour ago', user: 'karan.m@yahoo.com' },
  { id: 'FRD-3', score: 42, pnr: '3410294819', severity: 'LOW', reason: 'Frequent cancellation pattern (5th ticket cancelled in 48 hours)', time: '3 hours ago', user: 'v_kumar@gmail.com' }
];

export const adminService = {
  async getDashboardKPIs() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.DASHBOARD),
      () => Promise.resolve(ADMIN_KPIS)
    );
  },

  async getKPIs() {
    return this.getDashboardKPIs();
  },

  async getTrains() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.TRAINS.SEARCH, { params: { origin: 'ALL', destination: 'ALL' } }),
      () => Promise.resolve(adminTrains)
    );
  },

  async createTrain(trainData) {
    const newTrain = {
      ...trainData,
      id: `TR-${trainData.trainNumber}`,
      distanceKm: 500,
      onTimeRating: 95,
      classes: [
        { travelClass: '3A', fare: 950, status: 'AVAILABLE', availableSeats: 64, confirmationProbability: 100, cancellationRefundEstimated: 770, cateringIncluded: false, freeCancellationAvailable: true },
        { travelClass: '2A', fare: 1450, status: 'AVAILABLE', availableSeats: 24, confirmationProbability: 100, cancellationRefundEstimated: 1270, cateringIncluded: false, freeCancellationAvailable: true }
      ],
      coaches: [
        { coachId: 'B1', travelClass: '3A', totalBerths: 64, layout: '3A' },
        { coachId: 'A1', travelClass: '2A', totalBerths: 48, layout: '2A' }
      ]
    };
    adminTrains = [newTrain, ...adminTrains];
    return Promise.resolve(newTrain);
  },

  async getRefundQueue() {
    return Promise.resolve(REFUND_QUEUE);
  },

  async approveRefund(refundId) {
    const item = REFUND_QUEUE.find((r) => r.id === refundId);
    if (item) {
      item.status = 'SETTLED';
      item.slaStatus = 'COMPLETED';
    }
    return Promise.resolve({ success: true, refundId });
  },

  async getFraudAlerts() {
    return Promise.resolve(FRAUD_ALERTS);
  }
};

export default adminService;
