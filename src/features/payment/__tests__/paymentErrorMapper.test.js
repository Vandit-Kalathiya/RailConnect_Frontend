import test from 'node:test';
import assert from 'node:assert/strict';

import { mapPaymentError, ErrorSeverity } from '../utils/paymentErrorMapper.js';

test('Error Mapping: Every error response answers the 4 critical clarity questions', () => {
  const codes = [
    'USER_CANCELLED',
    'PROVIDER_UNAVAILABLE',
    'HOLD_EXPIRED',
    'IDEMPOTENCY_KEY_REUSE_MISMATCH',
    'PROVIDER_OUTCOME_UNKNOWN',
    'REFUND_EXCEEDS_CAPTURED_AMOUNT',
    'RANDOM_UNKNOWN_CODE'
  ];

  for (const code of codes) {
    const res = mapPaymentError({ code });
    assert.ok(res.whatHappened, `Missing whatHappened for ${code}`);
    assert.ok(res.moneyStatus, `Missing moneyStatus for ${code}`);
    assert.ok(res.bookingStatus, `Missing bookingStatus for ${code}`);
    assert.ok(res.nextAction, `Missing nextAction for ${code}`);
  }
});

test('Error Mapping: USER_CANCELLED informs that no money was deducted and allows retry', () => {
  const res = mapPaymentError({ code: 'USER_CANCELLED' });
  assert.equal(res.severity, ErrorSeverity.RECOVERABLE);
  assert.match(res.moneyStatus.toLowerCase(), /no money/);
  assert.equal(res.actionType, 'RETRY_NOW');
});

test('Error Mapping: PROVIDER_OUTCOME_UNKNOWN explicitly instructs user not to make duplicate payment', () => {
  const res = mapPaymentError({ code: 'PROVIDER_OUTCOME_UNKNOWN' });
  assert.equal(res.severity, ErrorSeverity.CHECK_STATUS);
  assert.match(res.nextAction.toLowerCase(), /not make another payment/);
  assert.equal(res.actionType, 'CHECK_STATUS');
});

test('Error Mapping: HOLD_EXPIRED is fatal and directs passenger to restart search', () => {
  const res = mapPaymentError({ code: 'HOLD_EXPIRED' });
  assert.equal(res.severity, ErrorSeverity.FATAL);
  assert.equal(res.actionType, 'RESTART_BOOKING');
});
