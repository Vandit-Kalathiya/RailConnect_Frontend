/**
 * Real-Time Proactive Engagement & Dynamic Recommendations Service (/api/v1/recommendations)
 * Maps to Section 8 of INSIGHT_SERVICE_UI_INTEGRATION_GUIDE.md
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

export const engagementService = {
  /**
   * Fetch active proactive recommendation feed for current authenticated passenger
   * @param {number} page
   * @param {number} size
   * @returns {Promise<{ data: { content: Array, pageNumber: number, pageSize: number, totalElements: number, totalPages: number, first: boolean, last: boolean } }>}
   */
  async getMyRecommendations(page = 0, size = 20) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.ENGAGEMENT.RECOMMENDATIONS_ME, { params: { page, size } }),
      () =>
        Promise.resolve({
          data: {
            content: [
              {
                id: 'rec_delay_12951',
                category: 'DELAY_IMPACT',
                title: 'Delay Assistance: Train 12951',
                body: 'Rajdhani Express (12951) is currently running ~25 mins behind schedule due to track maintenance near Surat.',
                reason: 'A train on your active booking itinerary has an estimated arrival delay.',
                createdAt: new Date().toISOString()
              },
              {
                id: 'rec_waitlist_cnf_22953',
                category: 'WAITLIST_PROMOTION',
                title: 'High Confirmation Window: WL 4 to CNF',
                body: 'Based on chart allocation patterns, 14 berths are expected to release at 18:00 for August Kranti Rajdhani (22953).',
                reason: 'Predictive confirmation probability exceeds 92% based on historical charts.',
                createdAt: new Date(Date.now() - 3600000).toISOString()
              }
            ],
            pageNumber: 0,
            pageSize: size,
            totalElements: 2,
            totalPages: 1,
            first: true,
            last: true
          }
        })
    );
  },

  /**
   * Closed-loop telemetry: Record recommendation card impression when visible in viewport
   * @param {string} id
   */
  async recordImpression(id) {
    if (!id) return Promise.resolve();
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.ENGAGEMENT.IMPRESSION(id)),
      () => Promise.resolve()
    );
  },

  /**
   * Closed-loop telemetry: Record recommendation CTA click action
   * @param {string} id
   */
  async recordClick(id) {
    if (!id) return Promise.resolve();
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.ENGAGEMENT.CLICK(id)),
      () => Promise.resolve()
    );
  },

  /**
   * Closed-loop telemetry: Record explicit dismissal of recommendation card
   * @param {string} id
   */
  async recordDismiss(id) {
    if (!id) return Promise.resolve();
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.ENGAGEMENT.DISMISS(id)),
      () => Promise.resolve()
    );
  },

  /**
   * Fetch transparent AI explainability metrics and score breakdown for recommendation
   * @param {string} id
   */
  async getExplanation(id) {
    if (!id) return Promise.resolve({ data: null });
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.ENGAGEMENT.EXPLANATION(id)),
      () =>
        Promise.resolve({
          data: {
            id,
            reason: 'Generated deterministically using live railway operation events, delay impact vectors, and your travel profile.',
            score: 0.94,
            scoreBreakdown: {
              historicalDelayCorrelation: 0.95,
              routeAffinityMatch: 0.92,
              userBookingFrequency: 0.88,
              temporalUrgencyWeight: 0.98
            }
          }
        })
    );
  }
};

export default engagementService;
