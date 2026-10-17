import test from 'node:test';
import assert from 'node:assert/strict';
import { completedRefundTotal } from '../utils/refundSummary.js';

test('requested, processing, failed and unknown refunds never count as completed money', () => {
  const refunds = ['REFUND_REQUESTED', 'REFUND_PROCESSING', 'REFUND_FAILED', 'UNKNOWN'].map(status => ({ status, amount: 500 }));
  assert.equal(completedRefundTotal(refunds), 0);
});

test('only valid completed refund amounts contribute to the total', () => {
  assert.equal(completedRefundTotal([
    { status: 'REFUND_COMPLETED', amount: '150.50' },
    { status: 'PROCESSED', amount: 100 },
    { status: 'REFUND_COMPLETED', amount: 'invalid' },
    { status: 'REFUND_COMPLETED', amount: -20 },
    { status: 'REFUND_PROCESSING', amount: 500 },
  ]), 250.5);
});
