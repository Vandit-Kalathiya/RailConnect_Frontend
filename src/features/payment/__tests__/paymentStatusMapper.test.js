import test from 'node:test';
import assert from 'node:assert/strict';

import { getPaymentUiState, getPaymentStatusMeta } from '../utils/paymentStatusMapper.js';
import { PaymentStatus, PaymentUiState } from '../types/payment.types.js';

test('Critical Payment Invariant: PENDING is NEVER SUCCESS', () => {
  const uiState = getPaymentUiState(PaymentStatus.PENDING);
  assert.notEqual(uiState, PaymentUiState.SUCCESS);
  assert.equal(uiState, PaymentUiState.PROCESSING);
});

test('Payment Status: Only CAPTURED maps to SUCCESS', () => {
  const capturedState = getPaymentUiState(PaymentStatus.CAPTURED);
  assert.equal(capturedState, PaymentUiState.SUCCESS);

  const meta = getPaymentStatusMeta(PaymentStatus.CAPTURED);
  assert.equal(meta.variant, 'success');
  assert.equal(meta.label, 'Payment Confirmed');
});

test('Payment Status: INITIATED maps to CREATING', () => {
  assert.equal(getPaymentUiState(PaymentStatus.INITIATED), PaymentUiState.CREATING);
});

test('Payment Status: FAILED maps to FAILED', () => {
  assert.equal(getPaymentUiState(PaymentStatus.FAILED), PaymentUiState.FAILED);
});

test('Payment Status: EXPIRED maps to EXPIRED', () => {
  assert.equal(getPaymentUiState(PaymentStatus.EXPIRED), PaymentUiState.EXPIRED);
});

test('Payment Status: PARTIALLY_REFUNDED & REFUNDED mapping', () => {
  assert.equal(getPaymentUiState(PaymentStatus.PARTIALLY_REFUNDED), PaymentUiState.PARTIALLY_REFUNDED);
  assert.equal(getPaymentUiState(PaymentStatus.REFUNDED), PaymentUiState.REFUNDED);
});

test('Payment Status: Polling timeout gracefully maps to TIMEOUT', () => {
  const state = getPaymentUiState(PaymentStatus.PENDING, { isPollingTimeout: true });
  assert.equal(state, PaymentUiState.TIMEOUT);
  assert.notEqual(state, PaymentUiState.FAILED, 'Timeout must never be reported as payment failed');
});

test('Payment Status: Ambiguous network drops map to UNKNOWN_OUTCOME', () => {
  const state = getPaymentUiState(PaymentStatus.PENDING, { isAmbiguousNetwork: true });
  assert.equal(state, PaymentUiState.UNKNOWN_OUTCOME);
  assert.notEqual(state, PaymentUiState.FAILED, 'Network drop must never be reported as payment failed');
});
