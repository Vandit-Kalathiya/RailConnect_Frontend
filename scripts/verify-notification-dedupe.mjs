/**
 * Regression check for the booking-confirmation duplication bug.
 *
 * A single booking produces TWO realtime frames that carry identical title/message text:
 *   1. a raw BOOKING_UPDATE event on /topic/user/{id}/booking (no persisted row)
 *   2. the persisted BOOKING_CONFIRMATION notification on /user/queue/notifications
 *
 * The previous content-based dedupe collapsed them into one, so the drawer showed fewer
 * notifications than the unread badge counted. This script asserts they remain distinct.
 */

import { formatNotificationItem } from '../src/context/notificationModel.js';

// Minimal stand-in for mergeNotifications' identity logic, mirroring the real implementation.
const merge = (prev, incoming) => {
  const byKey = new Map(prev.map((n) => [n.dedupeKey || n.id, n]));
  incoming.forEach((item) => {
    if (!item) return;
    const key = item.dedupeKey || item.id;
    const existing = byKey.get(key);
    if (existing) {
      const preferServerId = existing.isEphemeral && !item.isEphemeral && existing.id !== item.id;
      if (existing.read !== item.read || preferServerId) {
        byKey.set(key, { ...existing, ...(preferServerId ? { id: item.id, isEphemeral: false } : {}), read: item.read });
      }
      return;
    }
    byKey.set(key, item);
  });
  return Array.from(byKey.values());
};

let failures = 0;
const check = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `\n        expected ${JSON.stringify(expected)}\n        actual   ${JSON.stringify(actual)}`}`);
};

// Frame 1: raw booking update on the per-user booking topic (envelope-wrapped, no server id).
const bookingFrame = {
  eventId: 'evt-booking-1',
  eventType: 'BOOKING_UPDATE',
  occurredAt: '2026-10-23T14:00:00Z',
  payload: { pnr: '8427195632', eventType: 'BookingConfirmed', message: 'PNR 8427195632 confirmed.' }
};

// Frame 2: the persisted notification row for the SAME booking, same rendered text.
const persistedRow = {
  id: 'notif-row-abc',
  subject: 'Booking Confirmation - PNR: 8427195632',
  content: 'PNR 8427195632 confirmed.',
  createdAt: '2026-10-23T14:00:01Z',
  isRead: false
};

const a = formatNotificationItem({
  ...bookingFrame.payload,
  syntheticId: `bkg_${bookingFrame.eventId}`,
  title: 'Booking Notification',
  category: 'BOOKING',
  createdAt: bookingFrame.occurredAt,
  read: false
});

const b = formatNotificationItem(persistedRow);

check('frame 1 formats (has identity)', a !== null, true);
check('frame 2 formats (has identity)', b !== null, true);
check('frame 1 is ephemeral (no server row)', a.isEphemeral, true);
check('frame 2 is persisted', b.isEphemeral, false);
check('distinct dedupe keys', a.dedupeKey !== b.dedupeKey, true);

const merged = merge([], [a, b]);
check('BOTH notifications survive the merge', merged.length, 2);

// A genuine redelivery of the same frame must still be suppressed.
const redelivered = merge(merged, [a]);
check('redelivery of frame 1 is suppressed', redelivered.length, 2);

// Redelivery of the persisted row must also be suppressed.
const redelivered2 = merge(merged, [b]);
check('redelivery of frame 2 is suppressed', redelivered2.length, 2);

// Identity-less items must be rejected rather than rendered as un-actionable ghosts.
check('identity-less item is rejected', formatNotificationItem({ title: 'x', message: 'y' }), null);

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
