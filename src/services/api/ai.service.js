/**
 * 8. AI Concierge & Predictive Insights Service (/api/v1/ai)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

const STORAGE_KEY = 'railconnect_ai_chat_sessions_v1';

export const INITIAL_CHAT_SESSIONS = [];

export const aiService = {
  /**
   * 8.1 AI Rail Concierge Chat Assistant
   * @param {{ message: string, conversationId?: string, sessionId?: string }} payload
   */
  async chat(payload) {
    const conversationId = payload.conversationId || payload.sessionId;
    const body = {
      message: payload.message,
      ...(conversationId ? { conversationId } : {})
    };

    return executeRequest(() => apiClient.post(API_ENDPOINTS.AI.CHAT, body, { timeout: 60000 }));
  },

  /**
   * 8.2 Server-side conversation history
   */
  async getConversations() {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.CONVERSATIONS));
  },

  /**
   * 8.3 Get messages for a specific conversation
   * @param {string} conversationId
   */
  async getConversationMessages(conversationId) {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.CONVERSATION_MESSAGES(conversationId)));
  },

  /**
   * 8.4 Personalized Travel Recommendations (Pull)
   */
  async getRecommendations() {
    try {
      return await executeRequest(() => apiClient.get(API_ENDPOINTS.AI.RECOMMENDATIONS));
    } catch {
      return [];
    }
  },

  /**
   * 8.5 Generate new Personalized Recommendations on demand
   * @param {{ origin?: string, destination?: string, travelClass?: string }} params
   */
  async generateRecommendations({ origin, destination, travelClass } = {}) {
    return executeRequest(() =>
      apiClient.post(API_ENDPOINTS.AI.GENERATE_RECOMMENDATIONS, null, {
        params: { origin, destination, travelClass },
        timeout: 45000
      })
    );
  },

  /**
   * 8.6 Dynamic Fare & Demand Pricing Predictor
   * @param {{ trainId: string, travelDate: string, travelClass: string }} payload
   */
  async predictPrice(payload) {
    return executeRequest(() => apiClient.post(API_ENDPOINTS.AI.PREDICT_PRICE, payload, { timeout: 30000 }));
  },

  /**
   * 8.7 Train Delay & Punctuality Predictor
   * @param {{ trainNumber: string, origin?: string, destination?: string }} params
   */
  async predictDelay(params) {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.PREDICT_DELAY, { params, timeout: 30000 }));
  },

  /**
   * 8.8 Operations & Analytics Dashboard (Admin / Ops)
   */
  async getAnalyticsDashboard() {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.DASHBOARD));
  },

  /**
   * 8.9 Operational AI Insights & Strategic Briefing (Admin / Ops)
   */
  async getOperationalInsights() {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.ANALYTICS_INSIGHTS, { timeout: 45000 }));
  },

  /**
   * 8.10 AI Provider Status & Active Model Health (Admin / Ops)
   */
  async getProviderStatus() {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.PROVIDER_STATUS));
  },

  // --- Session Management & Chat UI Helpers ---

  getChatSessions() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (e) {
      console.warn('Failed to load chat history from localStorage', e);
    }
    return INITIAL_CHAT_SESSIONS;
  },

  saveChatSessions(sessions) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch (e) {
      console.warn('Failed to persist chat sessions to localStorage', e);
    }
  },

  createNewSession(title = 'New Travel Enquiry') {
    return {
      id: `session-${Date.now()}`,
      title,
      category: 'GENERAL',
      timestamp: 'Just now',
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'AI',
          text: "Hello! I'm **RailConnect Copilot**, your dedicated AI travel architect and railway assistant. How can I assist with your journey today?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          meta: null,
          toolsExecuted: [],
          followUps: [
            'Find fastest train from Ahmedabad to Mumbai',
            'Check Tatkal booking opening time',
            'How do I track a refund?',
            'Check PNR confirmation probability'
          ]
        }
      ]
    };
  },

  async queryCopilot(prompt = '', conversationId) {
    try {
      const response = await this.chat({ message: prompt, conversationId });
      const rawData = response?.data || response;
      if (rawData?.reply) {
        return {
          data: {
            reply: rawData.reply,
            conversationId: rawData.conversationId || conversationId,
            toolsExecuted: rawData.toolsExecuted || [],
            trainPayload: rawData.trainPayload || null,
            probabilityGauge: rawData.probabilityGauge || null,
            followUps: (rawData.suggestedActions || []).map((a) => a.title || a) || [],
            meta: {
              confidence: rawData.confidence ?? null,
              latency: rawData.latency || null,
              model: rawData.model || null
            }
          }
        };
      }
    } catch (err) {
      console.warn('AI copilot error:', err);
    }

    return {
      data: {
        reply: 'The RailConnect AI Concierge is currently connecting to the intelligence server. Please retry in a moment or explore live train schedules from the search portal.',
        conversationId,
        toolsExecuted: [],
        trainPayload: null,
        followUps: [
          'Search live trains',
          'Check PNR status',
          'Help & refunds'
        ],
        meta: null
      }
    };
  }
};

export default aiService;

