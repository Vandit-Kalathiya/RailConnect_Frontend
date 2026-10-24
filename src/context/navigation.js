export const VIEW_TO_PATH = {
  HOME: '/',
  SEARCH_RESULTS: '/search',
  BOOKING: '/booking',
  CONFIRMATION: '/confirmation',
  MY_TRIPS: '/trips',
  PNR_STATUS: '/pnr-status',
  AI_COPILOT: '/ai-support',
  ACCOUNT: '/account',
  HELP: '/help',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  MFA_CHALLENGE: '/mfa-challenge',
  ACTIVE_SESSIONS: '/active-sessions',
  OPERATIONS: '/operations',
  ADMIN: '/admin'
};

export const PATH_TO_VIEW = {
  '/': 'HOME',
  '/home': 'HOME',
  '/search': 'SEARCH_RESULTS',
  '/booking': 'BOOKING',
  '/confirmation': 'CONFIRMATION',
  '/trips': 'MY_TRIPS',
  '/my-trips': 'MY_TRIPS',
  '/pnr-status': 'PNR_STATUS',
  '/pnr': 'PNR_STATUS',
  '/ai-support': 'AI_COPILOT',
  '/ai-copilot': 'AI_COPILOT',
  '/account': 'ACCOUNT',
  '/profile': 'ACCOUNT',
  '/help': 'HELP',
  '/support': 'HELP',
  '/refunds': 'HELP',
  '/login': 'LOGIN',
  '/register': 'REGISTER',
  '/forgot-password': 'FORGOT_PASSWORD',
  '/reset-password': 'RESET_PASSWORD',
  '/verify-email': 'VERIFY_EMAIL',
  '/mfa-challenge': 'MFA_CHALLENGE',
  '/active-sessions': 'ACTIVE_SESSIONS',
  '/operations': 'OPERATIONS',
  '/admin': 'ADMIN'
};

export const getViewFromPath = (pathname) => {
  if (!pathname) return 'HOME';
  if (pathname.startsWith('/operations')) return 'OPERATIONS';
  if (pathname.startsWith('/booking') || pathname.startsWith('/payments') || pathname.startsWith('/checkout')) return 'BOOKING';
  if (PATH_TO_VIEW[pathname]) return PATH_TO_VIEW[pathname];
  // Strip trailing slash
  const normalized = pathname.replace(/\/$/, '');
  return PATH_TO_VIEW[normalized] || 'HOME';
};
