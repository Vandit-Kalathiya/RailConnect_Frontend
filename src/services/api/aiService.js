import { MOCK_TRAINS, STATIONS } from '../../data/mockData.js';
import { simulateApiCall } from '../http/apiClient.js';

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
  },
  {
    id: 'session-3',
    title: 'Tatkal AC Booking Rules & Timings',
    category: 'GUIDANCE',
    timestamp: '3 days ago',
    messages: [
      {
        id: 'm-3-1',
        sender: 'USER',
        text: 'What are the exact Tatkal timings for AC coaches and how can I book faster?',
        timestamp: '09:12 AM'
      },
      {
        id: 'm-3-2',
        sender: 'AI',
        text: 'Here are the official Indian Railways Tatkal quota rules:\n\n1. **AC Classes (1A, 2A, 3A, CC, EC):** Opens at **10:00 AM IST** exactly 1 day prior to departure.\n2. **Non-AC Classes (SL, 2S):** Opens at **11:00 AM IST** 1 day prior.\n\n⚡ **Pro Tips on RailConnect:**\n• Pre-save passenger details in your profile for **1-Click Autofill**\n• Use **RailConnect Wallet** for sub-second zero-OTP payment clearance\n• Our **10-minute authoritative seat hold** locks your berth the moment you select it on the coach map.',
        timestamp: '09:12 AM',
        meta: {
          confidence: 99,
          latency: '68ms',
          model: 'Gemini 2.0 Flash'
        },
        followUps: [
          'Add saved passenger now',
          'Top up RailConnect Wallet',
          'Check Tatkal charges for 3A'
        ]
      }
    ]
  }
];

export const aiService = {
  // Load sessions from localStorage or default
  getChatSessions() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load chat history from localStorage', e);
    }
    // Default seed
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
    const newSession = {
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
    return newSession;
  },

  async queryCopilot(prompt = '') {
    const p = prompt.toLowerCase();
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (p.includes('cheapest') || p.includes('cheap') || p.includes('low fare') || p.includes('budget')) {
      const cheapest = [...MOCK_TRAINS].sort((a, b) => a.classes[0].fare - b.classes[0].fare)[0];
      return simulateApiCall({
        data: {
          reply: `I analyzed all active schedules and found the most economical service:\n\n**${cheapest.trainName} (${cheapest.trainNumber})** departing from ${cheapest.fromStation.city} at **${cheapest.departureTime}**.\n\n• **Starting Fare:** ₹${cheapest.classes[0].fare} (${cheapest.classes[0].travelClass})\n• **On-Time Rating:** ${cheapest.onTimeRating}%\n• **Status:** Confirmed seats available.`,
          trainPayload: cheapest,
          followUps: [
            `Book ${cheapest.trainName} now`,
            'Compare with Vande Bharat Express',
            'Check senior citizen lower berth quota'
          ],
          meta: {
            confidence: 97,
            latency: '94ms',
            model: 'Gemini 2.0 Flash'
          }
        }
      }, 400);
    }

    if (p.includes('vande bharat') || p.includes('fastest') || p.includes('quick') || p.includes('mumbai')) {
      const vb = MOCK_TRAINS.find((t) => t.type === 'VANDE_BHARAT') || MOCK_TRAINS[0];
      return simulateApiCall({
        data: {
          reply: `The highest-speed premium service on this corridor is **${vb.trainName} (${vb.trainNumber})**.\n\n• **Travel Time:** ${vb.duration} (Saves over 2 hours vs regular express)\n• **Departure:** ${vb.departureTime} from ${vb.fromStation.city} (${vb.fromStation.code})\n• **Arrival:** ${vb.arrivalTime} at ${vb.toStation.city} (${vb.toStation.code})\n• **Amenities:** Executive rotatable seats, complimentary premium meals, onboard Wi-Fi, and 98% punctuality record.`,
          trainPayload: vb,
          followUps: [
            'Book Executive Class (EC)',
            'Book Chair Car (CC)',
            'View coach layout & window seats'
          ],
          meta: {
            confidence: 99,
            latency: '82ms',
            model: 'Gemini 2.0 Flash'
          }
        }
      }, 400);
    }

    if (p.includes('waitlist') || p.includes('wl') || p.includes('confirm') || p.includes('probability')) {
      return simulateApiCall({
        data: {
          reply: `Here is our machine learning confirmation analysis for your route:\n\n• **Predicted Final Status:** **CONFIRMED (CNF)**\n• **Probability Score:** **94% (Very High Confidence)**\n• **Historical Clearance:** On average, 22-28 seats open up during chart preparation (T-4 hours before departure) due to VIP quota releases and cancellations.\n\nTip: You can opt for **Free Cancellation Protection** to guarantee a 100% instant refund if needed.`,
          probabilityGauge: {
            percentage: 94,
            level: 'HIGH_CONFIRMATION',
            pnr: '8427195632'
          },
          followUps: [
            'Find alternative trains with instant CNF seats',
            'How to get instant refund if not confirmed?',
            'Check Tatkal quota availability'
          ],
          meta: {
            confidence: 94,
            latency: '110ms',
            model: 'RailConnect ML Forecaster v3.1'
          }
        }
      }, 400);
    }

    if (p.includes('tatkal') || p.includes('timing') || p.includes('quota')) {
      return simulateApiCall({
        data: {
          reply: `**Tatkal & Premium Tatkal Booking Windows:**\n\n• **AC Classes (1A, 2A, 3A, CC, EC):** Opens at **10:00 AM IST** daily (1 day prior to travel date).\n• **Non-AC Classes (SL, 2S):** Opens at **11:00 AM IST** daily.\n\n⚡ **How to secure seats on RailConnect:**\n1. Ensure your co-travelers are saved in **Profile > Saved Passengers** for 1-click selection.\n2. Keep your **RailConnect Wallet** loaded for sub-second payment with zero gateway latency.\n3. Our **10-minute authoritative seat-hold** locks your berth the moment you select it on the coach schematic.`,
          followUps: [
            'Go to Saved Passengers',
            'Check Tatkal charges for AC 3-Tier',
            'Search trains for tomorrow'
          ],
          meta: {
            confidence: 99,
            latency: '74ms',
            model: 'Gemini 2.0 Flash'
          }
        }
      }, 400);
    }

    if (p.includes('refund') || p.includes('cancel') || p.includes('clerkage')) {
      return simulateApiCall({
        data: {
          reply: `**RailConnect Guaranteed Refund Policy:**\n\n• **Instant Settlement:** When choosing RailConnect Credits, your refund is credited **within 10 seconds** with an extra **+5% Bonus Credit**.\n• **Bank / UPI Settlement:** Settled directly to your source bank account within **2 to 4 hours** (tracked with official RRN reference).\n• **Cancellation Charges:** Flat IRS clerkage (₹180 for 3A/CC, ₹240 for 2A/1A) if cancelled 48+ hours prior. Zero deductions if Free Cancellation was opted.`,
          followUps: [
            'View My Trips & Cancellations',
            'Check RailConnect Wallet balance',
            'Track active refund status'
          ],
          meta: {
            confidence: 98,
            latency: '88ms',
            model: 'Gemini 2.0 Flash'
          }
        }
      }, 400);
    }

    // Default general intelligent response
    const defaultTrain = MOCK_TRAINS[0];
    return simulateApiCall({
      data: {
        reply: `I have analyzed the railway catalog for your query. Top recommended service:\n\n**${defaultTrain.trainName} (${defaultTrain.trainNumber})**\n• ${defaultTrain.fromStation.city} (${defaultTrain.departureTime}) → ${defaultTrain.toStation.city} (${defaultTrain.arrivalTime})\n• Duration: ${defaultTrain.duration} • On-Time: ${defaultTrain.onTimeRating}%\n• 48 Confirmed seats available right now starting from ₹${defaultTrain.classes[0].fare}.`,
        trainPayload: defaultTrain,
        followUps: [
          'Select seat on Coach Map',
          'Show intermediate halts & timetable',
          'Find evening trains'
        ],
        meta: {
          confidence: 95,
          latency: '90ms',
          model: 'Gemini 2.0 Flash'
        }
      }
    }, 400);
  }
};
