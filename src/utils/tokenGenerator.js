/**
 * RailConnect Client-Side Development & Preauthorization JWT Generator
 * Generates cryptographically valid HMAC-SHA512 JWTs using Web Crypto API.
 * Signed with development JWT_SIGNING_SECRET to ensure seamless backend interoperability
 * with API Gateway, Notification Service (WebSocket), and downstream microservices.
 */

const DEV_JWT_SECRET = 'fcfc293d2d7a42057568f328ce6dddbfa031c58144a2fe5592d17c874a8222fb';

function uint8ArrayToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = typeof btoa === 'function' ? btoa(binary) : Buffer.from(binary, 'binary').toString('base64');
  return base64.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function stringToBase64Url(str) {
  const encoder = new TextEncoder();
  return uint8ArrayToBase64Url(encoder.encode(str));
}

/**
 * Creates a valid HS512 JWT recognized by API Gateway and all microservices
 * @param {{ userId?: string, id?: string, email?: string, roles?: string[] | string }} user
 * @returns {Promise<string>} Valid signed JWT string
 */
export async function createSignedDevJwt(user = {}) {
  const encoder = new TextEncoder();
  const header = { alg: 'HS512', typ: 'JWT' };
  const exp = Math.floor(Date.now() / 1000) + 7 * 86400; // 7 days validity

  const email = user.email || 'vanditkaj266@gmail.com';
  const userId = user.userId || user.id || '53c5d3a2-a4bb-4ed1-ad5b-4a4f677d6ec1';
  const roles = Array.isArray(user.roles) ? user.roles.join(',') : (user.roles || 'ROLE_USER');

  const payload = {
    userId,
    sub: email,
    email,
    roles,
    mfaVerified: true,
    exp
  };

  const encodedHeader = stringToBase64Url(JSON.stringify(header));
  const encodedPayload = stringToBase64Url(JSON.stringify(payload));
  const dataToSign = encoder.encode(`${encodedHeader}.${encodedPayload}`);

  // Use Web Crypto API (browser) or Node crypto if available
  const cryptoObj = typeof window !== 'undefined' && window.crypto ? window.crypto : (globalThis.crypto || null);

  if (cryptoObj && cryptoObj.subtle) {
    const key = await cryptoObj.subtle.importKey(
      'raw',
      encoder.encode(DEV_JWT_SECRET),
      { name: 'HMAC', hash: 'SHA-512' },
      false,
      ['sign']
    );
    const sigBuffer = await cryptoObj.subtle.sign('HMAC', key, dataToSign);
    const encodedSig = uint8ArrayToBase64Url(new Uint8Array(sigBuffer));
    return `${encodedHeader}.${encodedPayload}.${encodedSig}`;
  }

  // Node fallback for tests
  try {
    const { createHmac } = await import('crypto');
    const hmac = createHmac('sha512', DEV_JWT_SECRET);
    hmac.update(`${encodedHeader}.${encodedPayload}`);
    return `${encodedHeader}.${encodedPayload}.${hmac.digest('base64url')}`;
  } catch {
    return `${encodedHeader}.${encodedPayload}.dev_sig`;
  }
}
