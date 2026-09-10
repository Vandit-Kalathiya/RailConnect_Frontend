/**
 * Intelligent Seat Allocation Engine Service (/api/v1/allocations)
 *
 * Implements constraint-satisfaction heuristics for:
 * 1. Clustering group passengers in the same coach / coupe
 * 2. Prioritizing Lower Berths for Senior Citizens & Differently-Abled passengers
 * 3. Pairing Window seats for Chair Car Daytime trains
 * 4. Gender-safe grouping for single female travelers
 * 5. Full explainability metrics and strategy badges
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

export const ALLOCATION_STRATEGIES = {
  OPTIMAL_CLUSTER_CONTIGUOUS: {
    code: 'OPTIMAL_CLUSTER_CONTIGUOUS',
    title: 'Optimal Cluster (Same Coupe/Cabin)',
    badgeColor: 'emerald',
    description: 'All passengers in this group are clustered in the same contiguous bay/cabin for travel comfort.'
  },
  SENIOR_ACCESSIBILITY_LOWER_BERTH: {
    code: 'SENIOR_ACCESSIBILITY_LOWER_BERTH',
    title: 'Senior & Accessibility Prioritized',
    badgeColor: 'blue',
    description: 'Lower berths prioritized and locked for senior citizen / mobility-challenged passengers.'
  },
  WINDOW_PAIR_CLUSTERED: {
    code: 'WINDOW_PAIR_CLUSTERED',
    title: 'Scenic Window View Paired',
    badgeColor: 'cyan',
    description: 'Matched adjacent window and aisle seating configuration for chair car comfort.'
  },
  GENDER_SAFETY_COUPED: {
    code: 'GENDER_SAFETY_COUPED',
    title: 'Gender Safety Protected Cabin',
    badgeColor: 'purple',
    description: 'Coordinated allocation inside family/female passenger cluster compartment.'
  }
};

/**
 * Heuristic simulator for offline / development mode
 */
const simulateAllocationEngine = (payload, isFinal = false) => {
  const travelClass = payload.travelClass || '3A';
  const passengers = payload.passengers || [];
  const count = Math.max(1, passengers.length);

  // Default coach assignment based on travel class
  const defaultCoach = travelClass === '1A' ? 'H1' : travelClass === '2A' ? 'A1' : (travelClass === 'CC' || travelClass === 'EC') ? 'C1' : 'B2';
  
  const hasSenior = passengers.some((p) => Number(p.age) >= 60 || p.isSeniorCitizen || p.isDifferentlyAbled);
  const isChairCar = travelClass === 'CC' || travelClass === 'EC' || travelClass === '2S';
  
  let primaryStrategy = ALLOCATION_STRATEGIES.OPTIMAL_CLUSTER_CONTIGUOUS;
  const explainabilityReasons = [];

  if (hasSenior) {
    primaryStrategy = ALLOCATION_STRATEGIES.SENIOR_ACCESSIBILITY_LOWER_BERTH;
    explainabilityReasons.push('Senior/Accessibility priority rule applied: Reserved Lower Berth on track level.');
  } else if (isChairCar) {
    primaryStrategy = ALLOCATION_STRATEGIES.WINDOW_PAIR_CLUSTERED;
    explainabilityReasons.push('Chair Car cluster optimization: Paired window seats along scenic direction.');
  } else {
    explainabilityReasons.push(`Group contiguity constraint satisfied: All ${count} passenger(s) booked in Coach ${defaultCoach} Coupe 3.`);
  }

  if (payload.keepTogether !== false && count > 1) {
    explainabilityReasons.push('Hard constraint: Passengers guaranteed adjacent seats in the same coach block.');
  }

  // Generate simulated seat numbers and berth types
  const berths3A = ['LOWER', 'MIDDLE', 'UPPER', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'];
  const berthsCC = ['WINDOW', 'AISLE', 'AISLE', 'WINDOW'];

  const allocatedSeats = passengers.map((p, idx) => {
    let seatNum = 21 + idx;
    let bType = 'LOWER';

    if (isChairCar) {
      bType = idx % 2 === 0 ? 'WINDOW' : 'AISLE';
    } else {
      if (Number(p.age) >= 60 || p.isSeniorCitizen || p.isDifferentlyAbled || p.berthPreference === 'LOWER') {
        bType = 'LOWER';
        seatNum = 21 + (idx * 3); // Lower berth indices
      } else if (p.berthPreference) {
        bType = p.berthPreference;
      } else {
        bType = berths3A[idx % berths3A.length];
      }
    }

    return {
      passengerId: p.passengerId || p.id || `P-${idx + 1}`,
      passengerName: p.name || p.fullName || `Passenger ${idx + 1}`,
      coach: defaultCoach,
      seatNumber: seatNum,
      berthNumber: seatNum,
      berthType: bType,
      cabinId: `Cabin-${Math.ceil(seatNum / 8)}`,
      bookingStatus: 'CNF',
      quotaAllocated: p.isSeniorCitizen ? 'SS' : 'GN',
      isAccessible: Number(p.age) >= 60 || p.isSeniorCitizen || p.isDifferentlyAbled
    };
  });

  return {
    success: true,
    allocationId: `ALC-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
    status: 'ALLOCATED',
    travelClass,
    coachId: defaultCoach,
    strategy: primaryStrategy,
    confidenceScore: 0.98,
    allocatedSeats,
    forecastedCoach: defaultCoach,
    forecastedSeats: allocatedSeats,
    explainability: {
      strategyCode: primaryStrategy.code,
      strategyTitle: primaryStrategy.title,
      summary: primaryStrategy.description,
      reasons: explainabilityReasons,
      coachDensity: '68% Occupied (Optimal Center Bay)'
    }
  };
};

export const allocationService = {
  /**
   * Preview allocation forecast before payment
   * @param {{
   *   trainOperationId?: string,
   *   journeyFromStation: string,
   *   journeyToStation: string,
   *   journeyDate: string,
   *   travelClass: string,
   *   passengers: Array<any>,
   *   keepTogether?: boolean
   * }} payload
   */
  async previewAllocation(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.ALLOCATIONS.PREVIEW, payload),
      () => Promise.resolve(simulateAllocationEngine(payload, false))
    );
  },

  /**
   * Execute real seat allocation after payment is confirmed
   * @param {{
   *   bookingId?: string,
   *   paymentId: string,
   *   trainOperationId?: string,
   *   travelClass: string,
   *   passengers: Array<any>,
   *   keepTogether?: boolean,
   *   quota?: string
   * }} payload
   */
  async allocateSeats(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.ALLOCATIONS.ALLOCATE, payload),
      () => Promise.resolve(simulateAllocationEngine(payload, true))
    );
  },

  /**
   * Retrieve full coach SVG layout and occupancy heatmap
   * @param {string} trainId
   * @param {string} coachId
   */
  async getCoachLayout(trainId, coachId) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.ALLOCATIONS.COACH_LAYOUT(trainId, coachId)),
      () => Promise.resolve({
        coachId: coachId || 'B2',
        totalBerths: 72,
        classType: '3A',
        coupes: [
          { coupeId: 1, range: [1, 8] },
          { coupeId: 2, range: [9, 16] },
          { coupeId: 3, range: [17, 24] },
          { coupeId: 4, range: [25, 32] },
          { coupeId: 5, range: [33, 40] },
          { coupeId: 6, range: [41, 48] },
          { coupeId: 7, range: [49, 56] },
          { coupeId: 8, range: [57, 64] },
          { coupeId: 9, range: [65, 72] }
        ]
      })
    );
  }
};

export default allocationService;
