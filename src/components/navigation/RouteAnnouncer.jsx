import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
const titles = { '/': 'Find your next journey', '/search': 'Find a train', '/trips': 'My trips', '/booking': 'Book your journey', '/booking/payment': 'Payment', '/pnr-status': 'PNR status', '/account': 'Your account', '/help': 'Help & support', '/ai-support': 'Travel assistant', '/login': 'Sign in', '/register': 'Create an account' };
export function RouteAnnouncer() {
  const { pathname } = useLocation();
  const title = titles[pathname] || (pathname.startsWith('/operations') ? 'Railway operations' : 'RailConnect');
  useEffect(() => {
    document.title = `${title} · RailConnect`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, title]);
  return <span className="sr-only" role="status" aria-live="polite">{title}</span>;
}
