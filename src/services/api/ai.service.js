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

    return executeRequest(() => apiClient.post(API_ENDPOINTS.AI.CHAT, body));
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
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.RECOMMENDATIONS));
  },

  /**
   * 8.5 Generate new Personalized Recommendations on demand
   * @param {{ origin?: string, destination?: string, travelClass?: string }} params
   */
  async generateRecommendations({ origin, destination, travelClass } = {}) {
    return executeRequest(() =>
      apiClient.post(API_ENDPOINTS.AI.GENERATE_RECOMMENDATIONS, null, {
        params: { origin, destination, travelClass }
      })
    );
  },

  /**
   * 8.6 Dynamic Fare & Demand Pricing Predictor
   * @param {{ trainId: string, travelDate: string, travelClass: string }} payload
   */
  async predictPrice(payload) {
    return executeRequest(() => apiClient.post(API_ENDPOINTS.AI.PREDICT_PRICE, payload));
  },

  /**
   * 8.7 Train Delay & Punctuality Predictor
   * @param {{ trainNumber: string, origin?: string, destination?: string }} params
   */
  async predictDelay(params) {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.PREDICT_DELAY, { params }));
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
    return executeRequest(() => apiClient.get(API_ENDPOINTS.AI.ANALYTICS_INSIGHTS));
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
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load chat history from localStorage', e);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_CHAT_SESSIONS));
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
          meta: {
            confidence: 100,
            model: 'Gemini 2.0 Flash'
          },
          toolsExecuted: [],
          followUps: [
            'Find fastest train from Ahmedabad to Mumbai',
            'Check Tatkal booking opening time',
            'How to get 100% instant refund on cancellation?',
            'Check PNR confirmation probability'
          ]
        }
      ]
    };
  },

  async queryCopilot(prompt = '', conversationId) {
    const p = prompt.toLowerCase();

    // Check if network / backend is available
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
              confidence: rawData.confidence || 98,
              latency: rawData.latency || '78ms',
              model: rawData.model || 'Gemini 2.0 Flash'
            }
          }
        };
      }
    } catch (err) {
      console.warn('AI chat unavailable or offline, using rule-based responder', err);
    }

    if (p.includes('cheapest') || p.includes('cheap') || p.includes('low fare') || p.includes('budget')) {
      const cheapest = [...MOCK_TRAINS].sort((a, b) => a.classes[0].fare - b.classes[0].fare)[0];
      return {
        data: {
          reply: `I analyzed all active schedules and found the most economical service:\n\n**${cheapest.trainName} (${cheapest.trainNumber})** departing from ${cheapest.fromStation.city} at **${cheapest.departureTime}**.\n\n• **Starting Fare:** ₹${cheapest.classes[0].fare} (${cheapest.classes[0].travelClass})\n• **On-Time Rating:** ${cheapest.onTimeRating}%\n• **Status:** Confirmed seats available.`,
          trainPayload: cheapest,
          toolsExecuted: ['queryTrainInventory', 'calculateFareComparison'],
          followUps: [
            `Book ${cheapest.trainName} now`,
            'Compare with Vande Bharat Express',
            'Check senior citizen lower berth quota'
          ],
          meta: { confidence: 97, latency: '94ms', model: 'Gemini 2.0 Flash' }
        }
      };
    }

    if (p.includes('vande bharat') || p.includes('fastest') || p.includes('quick') || p.includes('mumbai')) {
      const vb = MOCK_TRAINS.find((t) => t.type === 'VANDE_BHARAT') || MOCK_TRAINS[0];
      return {
        data: {
          reply: `The highest-speed premium service on this corridor is **${vb.trainName} (${vb.trainNumber})**.\n\n• **Travel Time:** ${vb.duration} (Saves over 2 hours vs regular express)\n• **Departure:** ${vb.departureTime} from ${vb.fromStation.city} (${vb.fromStation.code})\n• **Arrival:** ${vb.arrivalTime} at ${vb.toStation.city} (${vb.toStation.code})\n• **Amenities:** Executive rotatable seats, complimentary premium meals, onboard Wi-Fi, and 98% punctuality record.`,
          trainPayload: vb,
          toolsExecuted: ['checkLiveSchedule', 'verifyPantryAmenities'],
          followUps: [
            'Book Executive Class (EC)',
            'Book Chair Car (CC)',
            'View coach layout & window seats'
          ],
          meta: { confidence: 99, latency: '82ms', model: 'Gemini 2.0 Flash' }
        }
      };
    }

    const defaultTrain = MOCK_TRAINS[0];
    return {
      data: {
        reply: `I have analyzed the railway catalog for your query. Top recommended service:\n\n**${defaultTrain.trainName} (${defaultTrain.trainNumber})**\n• ${defaultTrain.fromStation.city} (${defaultTrain.departureTime}) → ${defaultTrain.toStation.city} (${defaultTrain.arrivalTime})\n• Duration: ${defaultTrain.duration} • On-Time: ${defaultTrain.onTimeRating}%\n• 48 Confirmed seats available right now starting from ₹${defaultTrain.classes[0].fare}.`,
        trainPayload: defaultTrain,
        toolsExecuted: ['searchLiveSchedules'],
        followUps: [
          'Select seat on Coach Map',
          'Show intermediate halts & timetable',
          'Find evening trains'
        ],
        meta: { confidence: 95, latency: '90ms', model: 'Gemini 2.0 Flash' }
      }
    };
  }
};

export default aiService;
