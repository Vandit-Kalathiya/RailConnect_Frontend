/**
 * RailConnect Role-Based Access Control (RBAC) System
 * 
 * Sourced directly from `RBAC_SPECIFICATION.md` & backend `SecurityConstants.java`
 * Implements 2-tier defense-in-depth authorization matching all 9 microservices.
 */

export const ROLES = Object.freeze({
  ADMIN:          'ROLE_ADMIN',          // Superuser — 100% Unrestricted Access
  OPERATOR:       'ROLE_OPERATOR',       // Simulation lifecycle, train generation, catalog mutations
  DISPATCHER:     'ROLE_DISPATCHER',     // Manual holds, platform assigns, priority & delay overrides
  STATION_MASTER: 'ROLE_STATION_MASTER', // Station display boards, platform management
  SUPPORT:        'ROLE_SUPPORT',        // Booking lookups, refunds, review moderation, notifications
  ANALYST:        'ROLE_ANALYST',        // Analytics dashboards, OTP, energy metrics & post-mortems
  USER:           'ROLE_USER',           // Passenger (Catalog search, booking, payment, profile)
  SYSTEM:         'ROLE_SYSTEM',         // Internal automated processor
  ANONYMOUS:      'ANONYMOUS'            // Public guest
});

/**
 * Maps raw backend Spring Security role strings to human-friendly display titles
 */
export function getRoleDisplayName(role) {
  if (!role) return 'Passenger';
  const cleanRole = role.startsWith('ROLE_') ? role : `ROLE_${role}`;
  switch (cleanRole) {
    case ROLES.ADMIN:
      return 'Administrator';
    case ROLES.OPERATOR:
      return 'Operations Controller';
    case ROLES.DISPATCHER:
      return 'Train Dispatcher';
    case ROLES.STATION_MASTER:
      return 'Station Master';
    case ROLES.SUPPORT:
      return 'Support Officer';
    case ROLES.ANALYST:
      return 'Data Analyst';
    case ROLES.USER:
    default:
      return 'Passenger';
  }
}

/**
 * Returns a short label suitable for compact badges/tags
 */
export function getRoleShortBadge(role) {
  if (!role) return 'Passenger';
  const cleanRole = role.startsWith('ROLE_') ? role : `ROLE_${role}`;
  switch (cleanRole) {
    case ROLES.ADMIN:
      return 'Admin';
    case ROLES.OPERATOR:
      return 'Ops';
    case ROLES.DISPATCHER:
      return 'Dispatch';
    case ROLES.STATION_MASTER:
      return 'Station';
    case ROLES.SUPPORT:
      return 'Support';
    case ROLES.ANALYST:
      return 'Analyst';
    case ROLES.USER:
    default:
      return 'Passenger';
  }
}


// ─── 2. Microservice Endpoint & Feature Access Matrix (Section 3) ──────────────
export const PERMISSIONS = Object.freeze({
  // 3.1 & 3.2: Auth & User Profile Management
  MANAGE_OWN_PROFILE:        [ROLES.USER, ROLES.ADMIN],
  VIEW_ANY_USER_PROFILE:     [ROLES.ADMIN, ROLES.SUPPORT],
  DELETE_USER:               [ROLES.ADMIN],

  // 3.3: Train Catalog Service (Port 4002)
  VIEW_PUBLIC_CATALOG:       [ROLES.ANONYMOUS, ROLES.USER, ROLES.ADMIN, ROLES.OPERATOR, ROLES.DISPATCHER, ROLES.STATION_MASTER, ROLES.SUPPORT, ROLES.ANALYST],
  MUTATE_TRAIN_CATALOG:      [ROLES.ADMIN, ROLES.OPERATOR],
  MUTATE_STATIONS:           [ROLES.ADMIN, ROLES.OPERATOR],
  SEED_CATALOG_DATA:         [ROLES.ADMIN],

  // 3.4 & 3.5: Booking & Payment Services (Ports 4003 & 4004)
  BOOK_TICKET:               [ROLES.USER, ROLES.ADMIN],
  VIEW_OWN_BOOKINGS:         [ROLES.USER, ROLES.ADMIN],
  VIEW_ANY_BOOKING:          [ROLES.ADMIN, ROLES.SUPPORT],
  CANCEL_TICKET:             [ROLES.USER, ROLES.ADMIN],
  INITIATE_PAYMENT:          [ROLES.USER, ROLES.ADMIN],
  PROCESS_REFUNDS:           [ROLES.ADMIN, ROLES.SUPPORT, ROLES.SYSTEM],

  // 3.6: Notification Service (Port 4005)
  RECEIVE_INBOX_NOTIF:       [ROLES.USER, ROLES.ADMIN],
  DISPATCH_TARGETED_NOTIF:   [ROLES.ADMIN, ROLES.SUPPORT, ROLES.SYSTEM],
  BROADCAST_SYSTEM_ALERT:    [ROLES.ADMIN, ROLES.OPERATOR, ROLES.SYSTEM],

  // 3.7: Feedback Service (Port 4006)
  SUBMIT_REVIEW:             [ROLES.USER, ROLES.ADMIN],
  MODERATE_REVIEWS:          [ROLES.ADMIN, ROLES.SUPPORT],

  // 3.8 & 3.9: Insight AI & Simulation Services (Ports 4007 & 4008)
  PASSENGER_AI_CHAT:         [ROLES.USER, ROLES.ADMIN],
  VIEW_OPS_CONTROL_ROOM:     [ROLES.ADMIN, ROLES.OPERATOR, ROLES.DISPATCHER, ROLES.ANALYST],
  CONTROL_SIMULATION_ENGINE: [ROLES.ADMIN, ROLES.OPERATOR, ROLES.DISPATCHER],
  DISPATCH_OPERATIONS:       [ROLES.ADMIN, ROLES.OPERATOR, ROLES.DISPATCHER],
  AI_AUTOPILOT_ROUTING:      [ROLES.ADMIN, ROLES.OPERATOR, ROLES.DISPATCHER, ROLES.ANALYST],
  VIEW_OPS_ANALYTICS:        [ROLES.ADMIN, ROLES.OPERATOR, ROLES.ANALYST],
  ADMIN_SYSTEM_SETTINGS:     [ROLES.ADMIN]
});

// ─── 3. Helper: extract roles array from user ─────────────────────────────────
export function getUserRoles(user) {
  if (!user) return [];
  if (Array.isArray(user.roles) && user.roles.length > 0) {
    return user.roles.map((r) => (r.startsWith('ROLE_') ? r : `ROLE_${r}`));
  }
  if (user.role) {
    const r = user.role.startsWith('ROLE_') ? user.role : `ROLE_${user.role}`;
    return [r];
  }
  return [];
}

// ─── 4. Core RBAC Enforcement ────────────────────────────────────────────────
/**
 * Checks if user has any of the required roles.
 * Superuser Rule: ROLE_ADMIN and ROLE_SYSTEM have 100% unrestricted access.
 */
export function hasRole(user, ...requiredRoles) {
  if (!user) return false;
  const userRoles = getUserRoles(user);
  if (userRoles.length === 0) return false;

  // Superuser Guarantee (Specification Section 1)
  if (userRoles.includes(ROLES.ADMIN) || userRoles.includes(ROLES.SYSTEM)) {
    return true;
  }

  return requiredRoles.some((required) => {
    const normalised = required.startsWith('ROLE_') ? required : `ROLE_${required}`;
    return (
      userRoles.includes(normalised) ||
      userRoles.includes(normalised.replace('ROLE_', ''))
    );
  });
}

/**
 * Checks if user is permitted for a specific feature key based on PERMISSIONS matrix.
 */
export function hasPermission(user, permissionKey) {
  if (!user) return false;
  const allowedRoles = PERMISSIONS[permissionKey];
  if (!allowedRoles) return false;
  return hasRole(user, ...allowedRoles);
}

// ─── 5. Domain-Specific Access Helpers ────────────────────────────────────────
export const isAdmin         = (user) => Boolean(user && hasRole(user, ROLES.ADMIN));
export const isOperator      = (user) => Boolean(user && hasRole(user, ROLES.OPERATOR));
export const isDispatcher    = (user) => Boolean(user && hasRole(user, ROLES.DISPATCHER));
export const isStationMaster = (user) => Boolean(user && hasRole(user, ROLES.STATION_MASTER));
export const isSupport       = (user) => Boolean(user && hasRole(user, ROLES.SUPPORT));
export const isAnalyst       = (user) => Boolean(user && hasRole(user, ROLES.ANALYST));
export const isPassenger     = (user) => Boolean(user && hasRole(user, ROLES.USER));

/**
 * Operations & Simulation Control Room Clearance:
 * Allowed: ROLE_ADMIN, ROLE_OPERATOR, ROLE_DISPATCHER, ROLE_ANALYST
 */
export const canAccessOpsRoom = (user) =>
  Boolean(user && hasPermission(user, 'VIEW_OPS_CONTROL_ROOM'));

/**
 * Dispatch Actions (Manual Holds, Releases, Platform Reassignments, Delay Injections):
 * Allowed: ROLE_ADMIN, ROLE_OPERATOR, ROLE_DISPATCHER
 */
export const canDispatch = (user) =>
  Boolean(user && hasPermission(user, 'DISPATCH_OPERATIONS'));

/**
 * Simulation Engine Control (Start, Pause, Resume, Stop, Speed, Train Generation):
 * Allowed: ROLE_ADMIN, ROLE_OPERATOR, ROLE_DISPATCHER
 */
export const canControlSimulation = (user) =>
  Boolean(user && hasPermission(user, 'CONTROL_SIMULATION_ENGINE'));

/**
 * Train & Station Catalog Mutations:
 * Allowed: ROLE_ADMIN, ROLE_OPERATOR
 */
export const canMutateCatalog = (user) =>
  Boolean(user && hasPermission(user, 'MUTATE_TRAIN_CATALOG'));

/**
 * Seed Operations:
 * Allowed: ROLE_ADMIN only
 */
export const canSeedCatalog = (user) =>
  Boolean(user && hasPermission(user, 'SEED_CATALOG_DATA'));

/**
 * Refund Operations:
 * Allowed: ROLE_ADMIN, ROLE_SUPPORT, ROLE_SYSTEM
 */
export const canManageRefunds = (user) =>
  Boolean(user && hasPermission(user, 'PROCESS_REFUNDS'));

/**
 * Review & Feedback Moderation:
 * Allowed: ROLE_ADMIN, ROLE_SUPPORT
 */
export const canModerateFeedback = (user) =>
  Boolean(user && hasPermission(user, 'MODERATE_REVIEWS'));

/**
 * System Analytics & Heatmaps:
 * Allowed: ROLE_ADMIN, ROLE_OPERATOR, ROLE_ANALYST
 */
export const canViewOpsAnalytics = (user) =>
  Boolean(user && hasPermission(user, 'VIEW_OPS_ANALYTICS'));
