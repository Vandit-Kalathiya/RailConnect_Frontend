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
   * @param {{ message: string, sessionId?: string }} payload
   */
  async chat(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AI.CHAT, payload),
      () => mockFallback.chatWithAI(payload.message, payload.sessionId)
    );
  },

  /**
   * 8.2 Personalized Travel Recommendations
   */
  async getRecommendations() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.RECOMMENDATIONS),
      () =>
        Promise.resolve([
          {
            title: 'Weekend Escape to Goa',
            trainNumber: '12051',
            trainName: 'Jan Shatabdi Express',
            dealText: 'Flat 15% discount on Chair Car',
            confidence: 96
          },
          {
            title: 'Vande Bharat Experience: Delhi - Varanasi',
            trainNumber: '22436',
            trainName: 'Vande Bharat Express',
            dealText: 'Fastest 8-hr scenic corridor',
            confidence: 98
          }
        ])
    );
  },

  /**
   * 8.3 Dynamic Fare & Demand Pricing Predictor
   * @param {{ trainId: string, travelDate: string, travelClass: string }} payload
   */
  async predictPrice(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.AI.PREDICT_PRICE, payload),
      () => mockFallback.getPricePrediction(payload)
    );
  },

  /**
   * 8.4 Train Delay & Punctuality Predictor
   * @param {{ trainNumber: string, origin?: string, destination?: string }} params
   */
  async predictDelay(params) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.PREDICT_DELAY, { params }),
      () => mockFallback.getDelayPrediction(params.trainNumber)
    );
  },

  /**
   * 8.5 Operations & Analytics Dashboard
   */
  async getAnalyticsDashboard() {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.AI.DASHBOARD),
      () =>
        Promise.resolve({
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

  async queryCopilot(prompt = '') {
    const p = prompt.toLowerCase();

    // Check if network is available and execute
    try {
      const response = await this.chat({ message: prompt });
      if (response && response.reply) {
        return {
          data: {
            reply: response.reply,
            trainPayload: MOCK_TRAINS[0],
            followUps: (response.suggestedActions || []).map((a) => a.title),
            meta: {
              confidence: 98,
              latency: '78ms',
              model: 'Gemini 2.0 Flash'
            }
          }
        };
      }
    } catch {
      // Fall through to local intelligence parser
    }

    if (p.includes('cheapest') || p.includes('cheap') || p.includes('low fare') || p.includes('budget')) {
      const cheapest = [...MOCK_TRAINS].sort((a, b) => a.classes[0].fare - b.classes[0].fare)[0];
      return {
        data: {
          reply: `I analyzed all active schedules and found the most economical service:\n\n**${cheapest.trainName} (${cheapest.trainNumber})** departing from ${cheapest.fromStation.city} at **${cheapest.departureTime}**.\n\n• **Starting Fare:** ₹${cheapest.classes[0].fare} (${cheapest.classes[0].travelClass})\n• **On-Time Rating:** ${cheapest.onTimeRating}%\n• **Status:** Confirmed seats available.`,
          trainPayload: cheapest,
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
