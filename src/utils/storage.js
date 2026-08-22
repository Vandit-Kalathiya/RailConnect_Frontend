/**
 * Safe Local Storage & Session Helper
 * Provides resilient access to browser storage with JSON parsing and fallback.
 */

class StorageManager {
  isAvailable() {
    try {
      const test = '__rc_storage_test__';
      window.localStorage.setItem(test, test);
      window.localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  getItem(key, defaultValue = null) {
    if (!this.isAvailable()) return defaultValue;
    try {
      const item = window.localStorage.getItem(key);
      if (item === null || item === undefined) return defaultValue;
      return JSON.parse(item);
    } catch {
      // If not JSON, return as plain string
      return window.localStorage.getItem(key) || defaultValue;
    }
  }

  setItem(key, value) {
    if (!this.isAvailable()) return;
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      window.localStorage.setItem(key, serialized);
    } catch (e) {
      console.warn(`Failed to save key "${key}" to localStorage:`, e);
    }
  }

  removeItem(key) {
    if (!this.isAvailable()) return;
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      console.warn(`Failed to remove key "${key}" from localStorage:`, e);
    }
  }

  clear() {
    if (!this.isAvailable()) return;
    try {
      window.localStorage.clear();
    } catch (e) {
      console.warn('Failed to clear localStorage:', e);
    }
  }
}

export const storage = new StorageManager();
export default storage;
