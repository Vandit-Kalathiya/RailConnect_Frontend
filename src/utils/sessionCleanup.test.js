import test from 'node:test';
import assert from 'node:assert/strict';

import ENV_CONFIG from '../config/env.config.js';
import {
  USER_DATA_KEYS,
  USER_DATA_SESSION_KEYS,
  PRESERVED_KEYS,
  clearByPrefix,
  clearUserData,
} from '../utils/sessionCleanup.js';

/** A minimal in-memory Storage, so these tests need no browser. */
function createStorage() {
  const map = new Map();
  return {
    get length() {
      return map.size;
    },
    key(i) {
      return Array.from(map.keys())[i] ?? null;
    },
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
    clear() {
      map.clear();
    },
    _map: map,
  };
}

/** Installs fake storages for the duration of a test body. */
function withBrowserStorage(fn) {
  const original = { local: global.window, };
  const local = createStorage();
  const session = createStorage();
  global.window = { localStorage: local, sessionStorage: session };
  try {
    fn(local, session);
  } finally {
    global.window = original.local;
  }
}

test('Session cleanup: AI chat history is cleared on logout', () => {
  // The regression: chat history can contain PNRs and journey details, and previously survived
  // logout — readable by the next person to use the device.
  withBrowserStorage((local) => {
    local.setItem(ENV_CONFIG.STORAGE_KEYS.AI_CHAT_SESSIONS, '[]');
    clearUserData();
    assert.equal(local.getItem(ENV_CONFIG.STORAGE_KEYS.AI_CHAT_SESSIONS), null);
  });
});

test('Session cleanup: the booking session is cleared', () => {
  withBrowserStorage((_, session) => {
    session.setItem(ENV_CONFIG.STORAGE_KEYS.BOOKING_SESSION, '{"pnr":"1234567890"}');
    clearUserData();
    assert.equal(session.getItem(ENV_CONFIG.STORAGE_KEYS.BOOKING_SESSION), null);
  });
});

test('Session cleanup: payment idempotency keys are cleared by prefix', () => {
  // One key exists per booking, so the set cannot be enumerated in advance.
  withBrowserStorage((_, session) => {
    session.setItem('railconnect_idem_bk-1', 'key-a');
    session.setItem('railconnect_idem_bk-2', 'key-b');
    const result = clearUserData();
    assert.equal(session.getItem('railconnect_idem_bk-1'), null);
    assert.equal(session.getItem('railconnect_idem_bk-2'), null);
    assert.equal(result.prefixedKeys, 2);
  });
});

test('Session cleanup: credentials and profile are cleared', () => {
  withBrowserStorage((local) => {
    local.setItem(ENV_CONFIG.STORAGE_KEYS.ACCESS_TOKEN, 'jwt');
    local.setItem(ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN, 'refresh');
    local.setItem(ENV_CONFIG.STORAGE_KEYS.USER_PROFILE, '{"email":"a@b.c"}');
    local.setItem(ENV_CONFIG.STORAGE_KEYS.AUTH_TIMESTAMP, '1');

    clearUserData();

    for (const key of [
      ENV_CONFIG.STORAGE_KEYS.ACCESS_TOKEN,
      ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN,
      ENV_CONFIG.STORAGE_KEYS.USER_PROFILE,
      ENV_CONFIG.STORAGE_KEYS.AUTH_TIMESTAMP,
    ]) {
      assert.equal(local.getItem(key), null, `${key} should be cleared`);
    }
  });
});

test('Session cleanup: the device id and dev toggle are preserved', () => {
  // Their absence from the cleared list is a decision, not an oversight: re-issuing a device id on
  // every logout would defeat device recognition, and clearing a developer toggle would be a bug.
  withBrowserStorage((local) => {
    local.setItem(ENV_CONFIG.STORAGE_KEYS.DEVICE_ID, 'device-1');
    local.setItem(ENV_CONFIG.STORAGE_KEYS.FEATURE_LIVE_BACKEND, 'true');

    clearUserData();

    assert.equal(local.getItem(ENV_CONFIG.STORAGE_KEYS.DEVICE_ID), 'device-1');
    assert.equal(local.getItem(ENV_CONFIG.STORAGE_KEYS.FEATURE_LIVE_BACKEND), 'true');
  });
});

test('Session cleanup: unrelated keys are left alone', () => {
  // A blanket clear() would wipe another tab's or another feature's state.
  withBrowserStorage((local) => {
    local.setItem('some_other_app_key', 'value');
    clearUserData();
    assert.equal(local.getItem('some_other_app_key'), 'value');
  });
});

test('Session cleanup: every declared user-data key is actually cleared', () => {
  // Guards against a key being added to the list but miswired, or a new feature adding storage that
  // nobody clears. This is the assertion that keeps the list honest.
  withBrowserStorage((local, session) => {
    USER_DATA_KEYS.forEach((k) => k && local.setItem(k, 'value'));
    USER_DATA_SESSION_KEYS.forEach((k) => k && session.setItem(k, 'value'));

    clearUserData();

    USER_DATA_KEYS.forEach((k) => {
      if (k) assert.equal(local.getItem(k), null, `${k} should have been cleared`);
    });
    USER_DATA_SESSION_KEYS.forEach((k) => {
      if (k) assert.equal(session.getItem(k), null, `${k} should have been cleared`);
    });
  });
});

test('Session cleanup: no key is both cleared and preserved', () => {
  const overlap = USER_DATA_KEYS.filter((k) => PRESERVED_KEYS.includes(k));
  assert.deepEqual(overlap, [], 'a key cannot be both cleared and preserved');
});

test('Session cleanup: prefix clearing ignores non-matching keys', () => {
  withBrowserStorage((local) => {
    local.setItem('railconnect_idem_a', 'x');
    local.setItem('rc_access_token', 'jwt');
    const removed = clearByPrefix(local, 'railconnect_idem_');
    assert.equal(removed, 1);
    assert.equal(local.getItem('rc_access_token'), 'jwt');
  });
});

test('Session cleanup: prefix clearing removes every matching key', () => {
  // Removing while iterating a live Storage shifts indices and skips entries; this asserts the
  // collect-then-remove approach handles three in a row.
  withBrowserStorage((local) => {
    for (let i = 0; i < 3; i += 1) local.setItem(`railconnect_idem_${i}`, 'x');
    assert.equal(clearByPrefix(local, 'railconnect_idem_'), 3);
    assert.equal(local.length, 0);
  });
});

test('Session cleanup: a null prefix or storage is a no-op', () => {
  assert.equal(clearByPrefix(null, 'x'), 0);
  assert.equal(clearByPrefix({ length: 0, key: () => null }, null), 0);
});

test('Session cleanup: unavailable storage does not throw', () => {
  // Cleanup is best-effort: failing to clear must not break logout, which would leave the user
  // unable to sign out at all.
  const original = global.window;
  global.window = {
    get localStorage() {
      throw new Error('storage disabled');
    },
    get sessionStorage() {
      throw new Error('storage disabled');
    },
  };
  try {
    assert.doesNotThrow(() => clearUserData());
  } finally {
    global.window = original;
  }
});
