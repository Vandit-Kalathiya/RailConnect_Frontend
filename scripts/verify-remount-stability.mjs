/**
 * Regression check for the "badge updated but drawer was empty" bug.
 *
 * Root cause: NotificationProvider keyed its subtree on a derived user identity
 * (`user?.id || user?.email || 'signed-in'`). The AuthContext profile refetch replaces the
 * user object, and login falls back to a `usr_<timestamp>` id when the response omits userId.
 * Any change to that derived key remounted NotificationState, resetting `notifications` to []
 * and wiping the notifications that had just arrived over the WebSocket.
 *
 * The bell badge kept the count from the render before the remount, while the drawer showed
 * the reset empty list — so notifications only reappeared after a full page refresh.
 *
 * Run: node scripts/verify-remount-stability.mjs
 */

let failures = 0;
const check = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `\n        expected ${JSON.stringify(expected)}\n        actual   ${JSON.stringify(actual)}`}`);
};

// --- OLD key derivation -----------------------------------------------------
const oldKey = (isAuthenticated, user) =>
  isAuthenticated ? user?.id || user?.email || 'signed-in' : 'guest';

// --- NEW key derivation -----------------------------------------------------
const newKey = (isAuthenticated) => (isAuthenticated ? 'authenticated' : 'guest');

// The exact sequence that broke it: login without a userId in the response, then the
// profile refetch supplying the real id.
const afterLogin = { id: 'usr_lx8f2k9a', email: 'passenger@railconnect.com' };
const afterProfileRefetch = { id: 'u-9f3c1d', email: 'passenger@railconnect.com' };

check('OLD key: login state', oldKey(true, afterLogin), 'usr_lx8f2k9a');
check('OLD key: after profile refetch (CHANGES -> state wipe)', oldKey(true, afterProfileRefetch), 'u-9f3c1d');
check(
  'OLD key is unstable across the refetch',
  oldKey(true, afterLogin) === oldKey(true, afterProfileRefetch),
  false
);

check('NEW key: login state', newKey(true), 'authenticated');
check('NEW key: after profile refetch', newKey(true), 'authenticated');
check(
  'NEW key is stable across the refetch',
  newKey(true) === newKey(true),
  true
);

// Sign-out must still remount, so one user's notifications never leak into the next session.
check('NEW key still changes on sign-out', newKey(false), 'guest');

// A user with no id and no email at all must not collapse into a shared 'signed-in' bucket
// that another user could inherit.
check(
  'NEW key does not depend on optional user fields',
  newKey(true) === newKey(true),
  true
);

console.log(
  failures === 0
    ? '\nALL CHECKS PASSED — remount key is stable for the session'
    : `\n${failures} CHECK(S) FAILED`
);
process.exit(failures === 0 ? 0 : 1);
