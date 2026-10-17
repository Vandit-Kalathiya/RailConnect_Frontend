// Global polyfill for browser compatibility with WebSocket libraries (e.g. sockjs-client)
if (typeof window !== 'undefined') {
  if (typeof window.global === 'undefined') {
    window.global = window;
  }

  // Intercept deprecated 'unload' to 'pagehide' to prevent Chrome Permissions-Policy unload violation
  const origAddEventListener = window.addEventListener;
  const origRemoveEventListener = window.removeEventListener;

  window.addEventListener = function (type, listener, options) {
    if (type === 'unload') {
      return origAddEventListener.call(window, 'pagehide', listener, options);
    }
    return origAddEventListener.apply(window, arguments);
  };

  window.removeEventListener = function (type, listener, options) {
    if (type === 'unload') {
      return origRemoveEventListener.call(window, 'pagehide', listener, options);
    }
    return origRemoveEventListener.apply(window, arguments);
  };
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
