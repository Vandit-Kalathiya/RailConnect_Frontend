/**
 * 7. Feedback & Review Service (/api/v1/feedback)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { mockFallback } from '../http/mockFallback.js';

export const feedbackService = {
  /**
   * 7.1 Submit Train Journey Review
   * @param {{
   *   trainId: string,
   *   pnr: string,
   *   cleanlinessRating: number,
   *   punctualityRating: number,
   *   foodRating: number,
   *   staffRating: number,
   *   overallRating: number,
   *   comment?: string
   * }} payload
   */
  async submitReview(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.FEEDBACK.SUBMIT, payload),
      () => mockFallback.submitFeedback(payload)
    );
  },

  /**
   * 7.2 Get Train Rating Summary Breakdown
   * @param {string} trainId
   */
  async getTrainRatings(trainId) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.FEEDBACK.TRAIN_RATINGS(trainId)),
      () => mockFallback.getTrainRatings(trainId)
    );
  }
};

export default feedbackService;
