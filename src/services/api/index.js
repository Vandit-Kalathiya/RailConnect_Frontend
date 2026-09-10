/**
 * Unified RailConnect API Services Gateway
 * Industry-standard barrel export for all microservice domains.
 */

export { authService } from './auth.service.js';
export { userService } from './user.service.js';
export { trainService } from './train.service.js';
export { bookingService } from './booking.service.js';
export { paymentService } from './payment.service.js';
export { notificationService } from './notification.service.js';
export { feedbackService } from './feedback.service.js';
export { aiService } from './ai.service.js';
export { adminService } from './admin.service.js';
export { engagementService } from './engagement.service.js';
export { allocationService, ALLOCATION_STRATEGIES } from './allocation.service.js';

// HTTP Client & Error instances
export { apiClient, executeRequest, generateUUID, getDeviceId } from '../http/apiClient.js';
export { tokenManager } from '../http/tokenManager.js';
export { ApiError, normalizeApiError } from '../http/errorHandler.js';

// WebSocket client & channels
export { wsService } from '../websocket/stompClient.js';
export { wsChannels, WS_CHANNELS } from '../websocket/wsChannels.js';
export { useWebSocket } from '../websocket/useWebSocket.js';
