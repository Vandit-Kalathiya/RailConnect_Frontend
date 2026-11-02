import { parseNotificationContent } from '../utils/notificationParser.js';
export const formatNotificationItem = (item) => {
  if (!item || (typeof item !== 'object')) return null;

  const rawCreatedAt = item.createdAt || item.timestamp || item.occurredAt || item.sentAt || null;
  let normalizedCreatedAt = null;
  if (rawCreatedAt) {
    try {
      const d = new Date(rawCreatedAt);
      if (!Number.isNaN(d.getTime())) {
        normalizedCreatedAt = d.toISOString();
      }
    } catch {
      // ignore
    }
  }

  let timeStr = '';
  if (typeof item.timestamp === 'string' && (item.timestamp.includes('ago') || item.timestamp.toLowerCase() === 'just now' || item.timestamp.toLowerCase() === 'recent')) {
    timeStr = item.timestamp;
  } else if (normalizedCreatedAt) {
    try {
      const diffMs = Math.max(0, Date.now() - new Date(normalizedCreatedAt).getTime());
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) timeStr = 'Just now';
      else if (diffMins < 60) timeStr = `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
      else if (diffMins < 1440) timeStr = `${Math.floor(diffMins / 60)} hr${Math.floor(diffMins / 60) > 1 ? 's' : ''} ago`;
      else timeStr = new Date(normalizedCreatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      timeStr = 'Just now';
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

  // Identity resolution, in priority order:
  //   1. a server id (persisted row) — the only id mark-as-read/delete can act on
  //   2. a stable envelope id from the realtime transport (eventId)
  //   3. a caller-supplied synthetic key
  //
  // A fabricated id is deliberately NOT generated here. Doing so previously gave an ephemeral
  // booking frame an invented identity that could never reconcile with the persisted
  // notification for the same booking, so the two never merged and the drawer appeared stale.
  const serverId = item.id || null;
  const eventId = item.eventId || null;
  const syntheticId = item.syntheticId || null;

  const isEphemeral = !serverId;
  const dedupeKey = serverId || eventId || syntheticId;
  const id = dedupeKey;

  // Without any identity we cannot dedupe or act on the item; drop it rather than render a
  // ghost row that mark-as-read will fail on.
  if (!id) {
    return null;
  }

  return {
    id,
    dedupeKey,
    isEphemeral,
    title,
    message: parsed.cleanMessage,
    actionUrl: parsed.actionUrl,
    actionLabel: parsed.actionLabel,
    token: parsed.extractedToken,
    timestamp: timeStr || 'Just now',
    // Preserved as standard ISO timestamp for cursor tracking & accurate date sorting
    createdAt: normalizedCreatedAt || new Date().toISOString(),
    category: (item.category || item.channel || item.templateName || item.eventType || 'JOURNEY').toUpperCase(),
    priority: item.priority || 'NORMAL',
    read: Boolean(item.read ?? item.isRead ?? false)
  };
};
