/**
 * Global Toast Event Emitter
 * Allows firing rich toast notifications from anywhere in the application
 * (Contexts, React components, API interceptors, WebSocket listeners, background tasks).
 */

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
    const toastObj = { id, type, title, description };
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
