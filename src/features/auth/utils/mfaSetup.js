/** Only inline QR images supplied by our API are accepted; secrets never leave this flow. */
export function normalizeMfaSetup(response) {
  const raw = response?.data || response || {};
  const secret = raw.secretKey || raw.secret || raw.manualEntryKey;
  if (typeof secret !== 'string' || !secret.trim()) {
    throw new Error('The setup response did not contain an authenticator key.');
  }
  const supplied = typeof raw.qrCode === 'string' ? raw.qrCode : '';
  const inlineImage = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(supplied);
  const base64 = supplied.length > 0 && /^[A-Za-z0-9+/=]+$/.test(supplied);
  return { secret: secret.trim(), qrCode: inlineImage ? supplied : base64 ? `data:image/png;base64,${supplied}` : '' };
}
