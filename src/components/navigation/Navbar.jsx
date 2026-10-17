import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  TrainFront,
  Bell,
  Sun,
  Moon,
  User,
  LogOut,
  ArrowUpRight,
  Shield,
  Ticket,
  Bot,
  Menu,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/useAuth.js';
import { useUI } from '../../context/useUI.js';
import { useNotification } from '../../context/useNotification.js';
import { getRoleDisplayName } from '../../utils/rbac.js';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from '../ui/DropdownMenu.jsx';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle
} from '../ui/Sheet.jsx';
import { Button } from '../ui/Button.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Avatar, AvatarFallback } from '../ui/Avatar.jsx';

const navigationLinks = [
  { to: '/', label: 'Explore' },
  { to: '/trips', label: 'My trips' },
  { to: '/pnr-status', label: 'PNR status' },
  { to: '/help', label: 'Help & support' }
];

const accountLinks = [
  { to: '/account', label: 'Profile & passengers', icon: User },
  { to: '/trips', label: 'My trips & tickets', icon: Ticket },
  { to: '/active-sessions', label: 'Security & devices', icon: Shield },
  { to: '/ai-support', label: 'Travel assistant', icon: Bot }
];

export function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, canAccessOps, logout } = useAuth();
  const { theme, toggleTheme, setIsNotificationDrawerOpen } = useUI();
  const { unreadCount } = useNotification();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getInitials = () => {
    const name = user?.fullName || user?.name || user?.email || 'U';
    return name.charAt(0).toUpperCase();
  };

  const handleSignOut = () => {
    setMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="print:hidden sticky top-0 z-40 bg-card/90 backdrop-blur-md border-b border-border transition-colors">
      <div className="rc-page-shell h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-6">
          <Link
            to="/"
            aria-label="RailConnect home"
            className="flex items-center gap-2.5 shrink-0 font-bold text-lg tracking-tight group"
          >
            <span className="bg-primary text-primary-foreground rounded-xl p-2 transition-transform group-hover:scale-105 shadow-xs">
              <TrainFront className="w-5 h-5" />
            </span>
            <span className="text-foreground">
              RailConnect<span className="text-primary">.</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            {navigationLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 font-semibold'
                      : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right: Actions (Theme, Notifications, Account) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Theme Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="rounded-xl text-muted-foreground hover:text-foreground"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {/* Notifications Trigger */}
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsNotificationDrawerOpen(true)}
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
              className="relative rounded-xl text-muted-foreground hover:text-foreground"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-xs">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Button>
          )}

          {/* User Profile Dropdown (Desktop) */}
          {isAuthenticated ? (
            <div className="hidden sm:block">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-2xl hover:bg-muted/70 cursor-pointer"
                  >
                    <Avatar className="w-8 h-8 border border-border">
                      <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                        {getInitials()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-semibold text-foreground max-w-[120px] truncate">
                      {user?.fullName || user?.name || 'Account'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-64 p-2">
                  <DropdownMenuLabel className="font-normal px-2 py-2">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-bold text-foreground leading-none">
                        {user?.fullName || user?.name || 'Passenger'}
                      </p>
                      <p className="text-xs text-muted-foreground truncate leading-none">
                        {user?.email}
                      </p>
                      {canAccessOps && (
                        <div className="pt-1.5">
                          <Badge variant="primary" size="sm">
                            {getRoleDisplayName(user?.role)}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  {accountLinks.map(({ to, label, icon: Icon }) => (
                    <DropdownMenuItem
                      key={to}
                      onClick={() => navigate(to)}
                      className="cursor-pointer"
                    >
                      <Icon className="w-4 h-4 text-muted-foreground" />
                      <span>{label}</span>
                    </DropdownMenuItem>
                  ))}

                  {canAccessOps && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => navigate('/operations')}
                        className="text-primary font-semibold cursor-pointer"
                      >
                        <span>Operations workspace</span>
                        <ArrowUpRight className="w-4 h-4 ml-auto" />
                      </DropdownMenuItem>
                    </>
                  )}

                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="text-rose-600 dark:text-rose-400 cursor-pointer focus:bg-rose-50 dark:focus:bg-rose-950/50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Link to="/login">
              <Button size="sm" variant="primary">
                Sign in
              </Button>
            </Link>
          )}

          {/* Mobile Menu Drawer Trigger (sm:hidden) */}
          <div className="sm:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open mobile navigation">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>

              <SheetContent side="right" className="w-[85vw] max-w-sm p-6 flex flex-col justify-between">
                <div className="space-y-6">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2 text-left">
                      <span className="bg-primary text-primary-foreground rounded-lg p-1.5">
                        <TrainFront className="w-4 h-4" />
                      </span>
                      <span>RailConnect</span>
                    </SheetTitle>
                  </SheetHeader>

                  {/* Authenticated user summary if signed in */}
                  {isAuthenticated && (
                    <div className="p-3.5 rounded-2xl bg-muted/60 border border-border/80 flex items-center gap-3">
                      <Avatar className="w-10 h-10 border border-border">
                        <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                          {getInitials()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-foreground truncate">
                          {user?.fullName || user?.name || 'Passenger'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user?.email}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Navigation Links */}
                  <nav aria-label="Mobile main navigation" className="space-y-1">
                    <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                      Navigation
                    </p>
                    {navigationLinks.map(({ to, label }) => (
                      <NavLink
                        key={to}
                        to={to}
                        onClick={() => setMobileMenuOpen(false)}
                        end={to === '/'}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                            isActive
                              ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 font-semibold'
                              : 'text-foreground hover:bg-muted'
                          }`
                        }
                      >
                        {label}
                      </NavLink>
                    ))}
                  </nav>

                  {/* Account Links */}
                  {isAuthenticated && (
                    <nav aria-label="Mobile account navigation" className="space-y-1 pt-2 border-t border-border">
                      <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                        Account & Security
                      </p>
                      {accountLinks.map(({ to, label, icon: Icon }) => (
                        <Link
                          key={to}
                          to={to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
                        >
                          <Icon className="w-4 h-4 text-muted-foreground" />
                          <span>{label}</span>
                        </Link>
                      ))}

                      {canAccessOps && (
                        <Link
                          to="/operations"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold bg-primary/10 text-primary mt-2"
                        >
                          <span>Operations workspace</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      )}
                    </nav>
                  )}
                </div>

                {/* Footer action: Sign In or Sign Out */}
                <div className="pt-6 border-t border-border">
                  {isAuthenticated ? (
                    <Button
                      variant="destructive"
                      className="w-full justify-center"
                      onClick={handleSignOut}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign out
                    </Button>
                  ) : (
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="primary" className="w-full justify-center">
                        Sign in
                      </Button>
                    </Link>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
