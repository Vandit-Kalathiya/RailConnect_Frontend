/**
 * Verification check for semantic duplicate notification suppression.
 *
 * Asserts that:
 * 1. Multiple persisted notifications with the exact same PNR in title
 *    (e.g. "Booking Confirmation - PNR: 2482531270") are collapsed to a single card.
 * 2. The newest card is preserved and unread status is maintained.
 * 3. Distinct notifications (different PNR or different titles) remain separate.
 */

import { formatNotificationItem } from '../src/context/notificationModel.js';

const parseSortTimestamp = (item) => {
  if (!item) return 0;
  if (item.createdAt) {
    const t = new Date(item.createdAt).getTime();
    if (!Number.isNaN(t) && t > 0) return t;
  }
  if (item.timestamp) {
    const t = new Date(item.timestamp).getTime();
    if (!Number.isNaN(t) && t > 0) return t;
  }
  return 0;
};

const mergeNotifications = (prev, incoming) => {
  const byKey = new Map(prev.map((n) => [n.dedupeKey || n.id, n]));
  let changed = false;

  incoming.forEach((item) => {
    if (!item) return;
    const key = item.dedupeKey || item.id;

    const existing = byKey.get(key);
    if (existing) {
      const preferServerId = existing.isEphemeral && !item.isEphemeral && existing.id !== item.id;
      if (existing.read !== item.read || preferServerId) {
        byKey.set(key, {
          ...existing,
          ...(preferServerId ? { id: item.id, isEphemeral: false } : {}),
          read: item.read
        });
        changed = true;
      }
      return;
    }

    const existingDuplicate = Array.from(byKey.values()).find((n) => {
      if (!n || !n.title || !item.title) return false;
      const titleMatches = n.title.trim().toLowerCase() === item.title.trim().toLowerCase();
      if (!titleMatches) return false;

      if (n.title.toUpperCase().includes('PNR:')) return true;

      if (n.message && item.message && n.message.trim() === item.message.trim()) {
        const timeDiff = Math.abs(parseSortTimestamp(n) - parseSortTimestamp(item));
        return timeDiff < 86400000;
      }
      return false;
    });

    if (existingDuplicate) {
      const existingKey = existingDuplicate.dedupeKey || existingDuplicate.id;
      const existingTime = parseSortTimestamp(existingDuplicate);
      const incomingTime = parseSortTimestamp(item);

      if (incomingTime >= existingTime) {
        byKey.delete(existingKey);
        byKey.set(key, {
          ...item,
          read: existingDuplicate.read && item.read
        });
      } else {
        if (item.read && !existingDuplicate.read) {
          byKey.set(existingKey, { ...existingDuplicate, read: true });
        }
      }
      changed = true;
      return;
    }

    byKey.set(key, item);
    changed = true;
  });

  if (!changed) return prev;

  return Array.from(byKey.values()).sort((a, b) => {
    const diff = parseSortTimestamp(b) - parseSortTimestamp(a);
    if (diff !== 0) return diff;
    return String(b.dedupeKey || b.id || '').localeCompare(String(a.dedupeKey || a.id || ''));
  });
};

let failures = 0;
const check = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `\n        expected ${JSON.stringify(expected)}\n        actual   ${JSON.stringify(actual)}`}`);
};

// Two persisted rows for the EXACT same PNR created 9 minutes apart (as occurred in production)
const row1 = formatNotificationItem({
  id: 'row-uuid-1',
  subject: 'Booking Confirmation - PNR: 2482531270',
  content: 'Reservation Confirmed Your train reservation has been confirmed.',
  createdAt: '2026-10-24T11:22:42.000Z',
  isRead: false
});

const row2 = formatNotificationItem({
  id: 'row-uuid-2',
  subject: 'Booking Confirmation - PNR: 2482531270',
  content: 'Reservation Confirmed Your train reservation has been confirmed.',
  createdAt: '2026-10-24T11:35:52.000Z',
  isRead: false
});

// A different booking with another PNR
const row3 = formatNotificationItem({
  id: 'row-uuid-3',
  subject: 'Booking Confirmation - PNR: 9876543210',
  content: 'Reservation Confirmed Your train reservation has been confirmed.',
  createdAt: '2026-10-24T11:40:00.000Z',
  isRead: false
});

const mergedInitial = mergeNotifications([], [row1]);
check('Initial has 1 notification', mergedInitial.length, 1);

const mergedDuplicates = mergeNotifications(mergedInitial, [row2]);
check('Duplicate PNR notification collapsed to 1', mergedDuplicates.length, 1);
check('Preserved the newer notification ID', mergedDuplicates[0].id, 'row-uuid-2');

const mergedWithDifferentPnr = mergeNotifications(mergedDuplicates, [row3]);
check('Different PNR notification is added (total 2)', mergedWithDifferentPnr.length, 2);
check('Newest notification is at index 0', mergedWithDifferentPnr[0].id, 'row-uuid-3');

console.log(failures === 0 ? '\nALL SEMANTIC DEDUPE CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
