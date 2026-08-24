/**
 * 8. AI Concierge & Predictive Insights Service (/api/v1/ai)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { mockFallback } from '../http/mockFallback.js';
import { MOCK_TRAINS } from '../../data/mockData.js';

const STORAGE_KEY = 'railconnect_ai_chat_sessions_v1';

export const INITIAL_CHAT_SESSIONS = [
  {
    id: 'session-1',
    title: 'Fastest train from Ahmedabad to Mumbai',
    category: 'ROUTES',
    timestamp: '2 hours ago',
    messages: [
      {
        id: 'm-1-1',
        sender: 'USER',
        text: 'Which is the fastest train to travel between Ahmedabad and Mumbai?',
        timestamp: '10:14 AM'
      },
      {
        id: 'm-1-2',
        sender: 'AI',
        text: 'The fastest connection is **Vande Bharat Express (20902)**, completing the 493 km journey in just **5 hours 25 minutes** at an average speed of 91 km/h. It departs Ahmedabad (ADI) at 15:00 and reaches Mumbai Central (MMCT) at 20:25.\n\nIt currently has **48 confirmed Chair Car (CC) seats** available starting at ₹1,020.',
        timestamp: '10:14 AM',
        trainPayload: MOCK_TRAINS[0],
        meta: {
          confidence: 99,
          latency: '84ms',
          model: 'Gemini 2.0 Flash'
        },
        followUps: [
          'Book Vande Bharat CC seat',
          'Show intermediate halts & timings',
          'Check meal menu in Vande Bharat'
        ]
      }
    ]
  },
  {
    id: 'session-2',
    title: 'Waitlist 18 Confirmation Probability',
    category: 'FORECASTER',
    timestamp: 'Yesterday',
    messages: [
      {
        id: 'm-2-1',
        sender: 'USER',
        text: 'I have a ticket on Gujarat Mail with WL 18 in 3A for Friday. Will it get confirmed?',
        timestamp: '04:30 PM'
      },
      {
        id: 'm-2-2',
        sender: 'AI',
        text: 'Based on our ML forecasting model trained on 10+ years of Western Railway PRS chart history:\n\n• **Predicted Status:** Confirmed (CNF) or RAC 2 before chart prep\n• **Confirmation Probability:** **94% (Very High)**\n• **Peak Cancellation Window:** Chart preparation at 18:00 (4 hours before departure) clears an average of 24-30 waitlisted berths on this route.',
        timestamp: '04:30 PM',
        probabilityGauge: {
          percentage: 94,
          level: 'HIGH_CONFIRMATION',
          pnr: '4518293012'
        },
        meta: {
          confidence: 94,
          latency: '92ms',
          model: 'RailConnect ML Forecaster v3.1'
        },
        followUps: [
          'Show alternate trains with CNF seats',
          'What if it remains RAC?',
          'How does full refund work if not confirmed?'
        ]
      }
    ]
  }
];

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

    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AI.CHAT, body),
      () => mockFallback.chatWithAI(payload.message, conversationId)
    );
  },

  /**
   * 8.2 Server-side conversation history
   */
  async getConversations() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.CONVERSATIONS),
      () => Promise.resolve({ data: this.getChatSessions() })
    );
  },

  /**
   * 8.3 Get messages for a specific conversation
   * @param {string} conversationId
   */
  async getConversationMessages(conversationId) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.CONVERSATION_MESSAGES(conversationId)),
      () => Promise.resolve({ data: [] })
    );
  },

  /**
   * 8.4 Personalized Travel Recommendations (Pull)
   */
  async getRecommendations() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.RECOMMENDATIONS),
      () =>
        Promise.resolve({
          data: [
            {
              trainId: 'train_12951',
              trainNumber: '12951',
              trainName: 'Mumbai Tejas Rajdhani Express',
              origin: 'NDLS',
              destination: 'MMCT',
              matchScore: 0.96,
              reason: 'Matches your preferred high-speed departure window with 98% punctuality record.'
            },
            {
              trainId: 'train_20902',
              trainNumber: '20902',
              trainName: 'Vande Bharat Express',
              origin: 'ADI',
              destination: 'MMCT',
              matchScore: 0.94,
              reason: 'Fastest 5h 25m transit corridor with high seat availability in Chair Car.'
            },
            {
              trainId: 'train_12051',
              trainNumber: '12051',
              trainName: 'Madgaon Jan Shatabdi Express',
              origin: 'CSMT',
              destination: 'MAO',
              matchScore: 0.88,
              reason: 'Scenic Konkan coastal route recommended for weekend getaways.'
            }
          ]
        })
    );
  },

  /**
   * 8.5 Generate new Personalized Recommendations on demand
   * @param {{ origin?: string, destination?: string, travelClass?: string }} params
   */
  async generateRecommendations({ origin, destination, travelClass } = {}) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AI.GENERATE_RECOMMENDATIONS, null, {
        params: { origin, destination, travelClass }
      }),
      () => this.getRecommendations()
    );
  },

  /**
   * 8.6 Dynamic Fare & Demand Pricing Predictor
   * @param {{ trainId: string, travelDate: string, travelClass: string }} payload
   */
  async predictPrice(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AI.PREDICT_PRICE, payload),
      () => mockFallback.getPricePrediction(payload)
    );
  },

  /**
   * 8.7 Train Delay & Punctuality Predictor
   * @param {{ trainNumber: string, origin?: string, destination?: string }} params
   */
  async predictDelay(params) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.PREDICT_DELAY, { params }),
      () => mockFallback.getDelayPrediction(params.trainNumber)
    );
  },

  /**
   * 8.8 Operations & Analytics Dashboard (Admin / Ops)
   */
  async getAnalyticsDashboard() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.DASHBOARD),
      () =>
        Promise.resolve({
          data: {
            activeBookingsCount: 14820,
            onTimePerformanceRate: 94.8,
            systemOccupancyPercent: 88.3,
            revenueTrends: [
              { day: 'Mon', revenue: 420000 },
              { day: 'Tue', revenue: 480000 },
              { day: 'Wed', revenue: 510000 },
              { day: 'Thu', revenue: 590000 },
              { day: 'Fri', revenue: 740000 },
              { day: 'Sat', revenue: 890000 },
              { day: 'Sun', revenue: 820000 }
            ]
          }
        })
    );
  },

  /**
   * 8.9 Operational AI Insights & Strategic Briefing (Admin / Ops)
   */
  async getOperationalInsights() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.ANALYTICS_INSIGHTS),
      () =>
        Promise.resolve({
          data: {
            summary: 'Railway network operating within optimal dispatch parameters. Dynamic routing active across Western and Northern corridors with minimal congestion.',
            actionableRecommendations: [
              'Clear platform 4 track priority at Vadodara Junction for incoming Vande Bharat (20902).',
              'Pre-stage maintenance crew at Surat for scheduled bogie inspection turnaround.',
              'Expand Tatkal burst cache capacity before 10:00 AM AC booking window.'
            ],
            networkEfficiencyScore: 0.94,
            topBottleneckCorridor: 'Surat – Vadodara Junction Segment (Intermittent signal congestion)'
          }
        })
    );
  },

  /**
   * 8.10 AI Provider Status & Active Model Health (Admin / Ops)
   */
  async getProviderStatus() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.PROVIDER_STATUS),
      () =>
        Promise.resolve({
          data: {
            activeProvider: 'GEMINI',
            activeModel: 'gemini-2.0-flash',
            geminiEnabled: true,
            openaiEnabled: true,
            status: 'HEALTHY'
          }
        })
    );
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
