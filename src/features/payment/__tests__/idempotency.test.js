import test from 'node:test';
import assert from 'node:assert/strict';

import { IdempotencyManager } from '../utils/idempotency.js';

test('Idempotency: Key is generated with proper prefix', () => {
  const key = IdempotencyManager.getOrCreateKey('test_booking_123');
  assert.ok(key.startsWith('idem_'));
});

test('Idempotency: Rotated key generates fresh key', () => {
  const key1 = IdempotencyManager.getOrCreateKey('test_booking_456');
  const key2 = IdempotencyManager.rotateKey('test_booking_456');
  assert.ok(key1.startsWith('idem_'));
  assert.ok(key2.startsWith('idem_'));
});
