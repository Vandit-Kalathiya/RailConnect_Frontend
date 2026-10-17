export const isValidUUID = (str) => {
  if (!str || typeof str !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
};

export const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const CORRIDOR_STATIONS = [
  { code: 'ADI', name: 'Ahmedabad Junction', km: 0, platforms: 12 },
  { code: 'ND', name: 'Nadiad Junction', km: 46, platforms: 5 },
  { code: 'ANND', name: 'Anand Junction', km: 65, platforms: 6 },
  { code: 'BRC', name: 'Vadodara Junction', km: 100, platforms: 8 },
  { code: 'BH', name: 'Bharuch Junction', km: 171, platforms: 5 },
  { code: 'ST', name: 'Surat', km: 230, platforms: 6 },
  { code: 'NVS', name: 'Navsari', km: 260, platforms: 3 },
  { code: 'BL', name: 'Valsad', km: 299, platforms: 5 },
  { code: 'VAPI', name: 'Vapi', km: 325, platforms: 4 },
  { code: 'BVI', name: 'Borivali', km: 463, platforms: 10 },
  { code: 'MMCT', name: 'Mumbai Central', km: 493, platforms: 7 }
];
