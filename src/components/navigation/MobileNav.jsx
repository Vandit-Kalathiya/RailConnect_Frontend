import { NavLink, useLocation } from 'react-router-dom';
import { Search, Ticket, MapPin, User, HelpCircle } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Explore', icon: Search },
  { to: '/trips', label: 'My trips', icon: Ticket },
  { to: '/pnr-status', label: 'PNR status', icon: MapPin },
  { to: '/help', label: 'Help', icon: HelpCircle },
  { to: '/account', label: 'Account', icon: User }
];

export function MobileNav() {
  const location = useLocation();

  // Hide mobile bottom navigation during active booking, checkout, and payment flows
  // to avoid covering payment CTAs and prevent accidental navigation away from held seats.
  const isBookingOrPaymentFlow =
    location.pathname.startsWith('/booking') ||
    location.pathname.startsWith('/checkout') ||
    location.pathname.startsWith('/payments');

  if (isBookingOrPaymentFlow) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border px-3 pt-2 safe-area-pb transition-colors"
    >
      <div className="flex justify-around items-center">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-w-[56px] min-h-[48px] flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-2xl text-[11px] font-semibold transition-all select-none ${
                isActive
                  ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 shadow-2xs scale-105'
                  : 'text-muted-foreground hover:text-foreground'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="leading-none">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default MobileNav;
