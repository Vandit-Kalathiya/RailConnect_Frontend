import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeMfaSetup } from './mfaSetup.js';

test('authenticator setup requires a real server key', () => {
  for (const response of [null, {}, { data: {} }, { secret: ' ' }, { secret: 123 }]) {
    assert.throws(() => normalizeMfaSetup(response), /authenticator key/);
  }
});

test('authenticator setup supports API envelopes and inline QR images', () => {
  assert.deepEqual(normalizeMfaSetup({ data: { secretKey: ' ABCD ', qrCode: 'YWJjZA==' } }), {
    secret: 'ABCD', qrCode: 'data:image/png;base64,YWJjZA=='
  });
  assert.equal(normalizeMfaSetup({ manualEntryKey: 'ABCD', qrCode: 'data:image/png;base64,YWJjZA==' }).qrCode, 'data:image/png;base64,YWJjZA==');
});

test('external QR URLs and active image content are rejected without losing manual setup', () => {
  for (const qrCode of ['https://example.com/qr?secret=ABCD', 'javascript:alert(1)', 'data:image/svg+xml;base64,YWJjZA==', {}, null]) {
    assert.deepEqual(normalizeMfaSetup({ secret: 'ABCD', qrCode }), { secret: 'ABCD', qrCode: '' });
  }
});
