import { STATIONS, MOCK_TRAINS } from '../../data/mockData.js';
import { simulateApiCall } from '../http/apiClient.js';

export const trainService = {
  async getStations(query = '') {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? STATIONS.filter(
          (s) =>
            s.code.toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q) ||
            s.city.toLowerCase().includes(q)
        )
      : STATIONS;
    return simulateApiCall(filtered, 120);
  },

  async searchTrains(params = {}) {
    const { fromCode = 'ADI', toCode = 'MMCT' } = params;
    let results = MOCK_TRAINS.filter(
      (t) =>
        t.fromStation.code === fromCode &&
        t.toStation.code === toCode
    );

    if (results.length === 0) {
      const fromStn = STATIONS.find((s) => s.code === fromCode) || STATIONS[0];
      const toStn = STATIONS.find((s) => s.code === toCode) || STATIONS[1];
      results = MOCK_TRAINS.map((t, idx) => ({
        ...t,
        id: `${t.id}-${idx}`,
        fromStation: fromStn,
        toStation: toStn
      }));
    }

    return simulateApiCall(results, 300);
  },

  async getTrainDetails(trainId) {
    const train = MOCK_TRAINS.find((t) => t.id === trainId) || MOCK_TRAINS[0];
    return simulateApiCall(train, 150);
  },

  async getCoachSeats(trainId, coachId, travelClass = '3A') {
    const seats = [];
    const totalSeats = travelClass === '1A' ? 24 : travelClass === '2A' ? 48 : travelClass === 'CC' ? 78 : 64;

    const berthTypes3A = ['LOWER', 'MIDDLE', 'UPPER', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'];
    const berthTypesCC = ['WINDOW', 'AISLE', 'AISLE', 'WINDOW'];

    for (let i = 1; i <= totalSeats; i++) {
      let bType = 'LOWER';
      if (travelClass === 'CC' || travelClass === 'EC') {
        bType = berthTypesCC[(i - 1) % berthTypesCC.length];
      } else {
        bType = berthTypes3A[(i - 1) % berthTypes3A.length];
      }

      let status = 'AVAILABLE';
      if (i % 7 === 0 || i % 11 === 0) status = 'OCCUPIED';
      else if (i % 13 === 0) status = 'RESERVED';
      else if (i === 17 || i === 18 || i === 25 || i === 26) status = 'RECOMMENDED';

      seats.push({
        seatNumber: i,
        coachId,
        berthType: bType,
        status,
        travelClass,
        isSeniorPreferred: bType === 'LOWER'
      });
    }

    return simulateApiCall(seats, 150);
  }
};
