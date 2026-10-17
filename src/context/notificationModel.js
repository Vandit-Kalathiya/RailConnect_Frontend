import { parseNotificationContent } from '../utils/notificationParser.js';
export const formatNotificationItem = (item) => {
  if (!item || (typeof item !== 'object')) return null;

  let timeStr = item.timestamp;
  if (!timeStr && item.createdAt) {
    try {
      const diffMs = Date.now() - new Date(item.createdAt).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) timeStr = 'Just now';
      else if (diffMins < 60) timeStr = `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
      else if (diffMins < 1440) timeStr = `${Math.floor(diffMins / 60)} hr${Math.floor(diffMins / 60) > 1 ? 's' : ''} ago`;
      else timeStr = new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      timeStr = 'Recent';
    }
  }

  const title = (item.title || item.subject || 'Travel Update').trim();
  const rawBody = item.content || item.message || item.body || '';

  // Parse and strip HTML email boilerplate
  const parsed = parseNotificationContent(rawBody, title, item.metadata);

  // Filter out blank ghost notifications
  if (!title && !parsed.cleanMessage) {
    return null;
  }

  return {
    id: item.id || `notif_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    title,
    message: parsed.cleanMessage,
    actionUrl: parsed.actionUrl,
    actionLabel: parsed.actionLabel,
    token: parsed.extractedToken,
    timestamp: timeStr || 'Just now',
    category: (item.category || item.channel || item.templateName || item.eventType || 'JOURNEY').toUpperCase(),
    priority: item.priority || 'NORMAL',
    read: Boolean(item.read ?? item.isRead ?? false)
  };
};
