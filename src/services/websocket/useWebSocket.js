/**
 * React Hook for Real-time WebSocket Subscriptions
 * Automatically manages subscription lifecycle and teardown on component unmount.
 */

import { useEffect, useState, useRef } from 'react';
import { wsService } from './stompClient.js';

/**
 * Subscribe to a WebSocket channel from a React component
 * @param {string|null} destination - Topic/Queue URI (e.g. '/topic/alerts' or '/user/queue/notifications')
 * @param {(payload: any) => void} onMessage - Message handler
 * @param {boolean} [enabled=true] - Condition to activate subscription
 */
export function useWebSocket(destination, onMessage, enabled = true) {
  const [isConnected, setIsConnected] = useState(wsService.isConnected);
  const handlerRef = useRef(onMessage);

  useEffect(() => {
    handlerRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    const unsubConn = wsService.onConnectionChange((connected) => {
      setIsConnected(connected);
    });

    if (!enabled || !destination) {
      return unsubConn;
    }

    const subId = wsService.subscribe(destination, (payload) => {
      if (handlerRef.current) {
        handlerRef.current(payload);
      }
    });

    return () => {
      unsubConn();
      wsService.unsubscribe(subId);
    };
  }, [destination, enabled]);

  return { isConnected };
}

export default useWebSocket;
