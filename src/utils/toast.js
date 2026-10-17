/**
 * Global Toast Event Emitter with Sonner Integration
 * Allows firing rich toast notifications from anywhere in the application
 * (Contexts, React components, API interceptors, WebSocket listeners, background tasks).
 */
import { toast as sonnerToast } from 'sonner';

class ToastEmitter {
  constructor() {
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  show(type, title, description = '') {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    // Defensively sanitize description to strip any accidental raw HTML markup
    const cleanDesc = typeof description === 'string'
      ? description.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim()
      : '';

    // Deduplication check: prevent identical toast storms within 2 seconds
    const dedupeKey = `${type}:::${title}:::${cleanDesc}`;
    const now = Date.now();
    if (this.recentToasts && this.recentToasts.has(dedupeKey)) {
      const prevTime = this.recentToasts.get(dedupeKey);
      if (now - prevTime < 2000) {
        return null;
      }
    }
    if (!this.recentToasts) this.recentToasts = new Map();
    this.recentToasts.set(dedupeKey, now);

    // Housekeeping: clean entries older than 6 seconds
    if (this.recentToasts.size > 40) {
      for (const [k, ts] of this.recentToasts.entries()) {
        if (now - ts > 6000) this.recentToasts.delete(k);
      }
    }

    const toastObj = { id, type, title, description: cleanDesc };

    // Trigger Sonner toast if available with id deduplication
    try {
      if (typeof sonnerToast === 'function' || sonnerToast?.[type]) {
        const fn = sonnerToast[type] || sonnerToast;
        fn(title, { id: dedupeKey, description: cleanDesc });
      }
    } catch {
      // Ignore if called in environment without DOM/Sonner
    }

    this.listeners.forEach((listener) => {
      try {
        listener(toastObj);
      } catch (err) {
        console.error('[ToastEmitter] Listener execution error:', err);
      }
    });
    return id;
  }

  success(title, description = '') {
    return this.show('success', title, description);
  }

  error(title, description = '') {
    return this.show('error', title, description);
  }

  warning(title, description = '') {
    return this.show('warning', title, description);
  }

  info(title, description = '') {
    return this.show('info', title, description);
  }
}

export const toast = new ToastEmitter();
export default toast;
