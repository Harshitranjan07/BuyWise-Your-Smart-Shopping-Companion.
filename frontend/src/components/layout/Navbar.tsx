import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bell, Heart, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';
import { Button } from '../ui/primitives';
import { BuyWiseLogo } from '../ui/BuyWiseLogo';

const NAV_LINKS = [
  { to: '/deals', label: 'Explore' },
  { to: '/categories', label: 'Categories' },
  { to: '/compare', label: 'Compare' },
  { to: '/tracker', label: 'Price Tracker' },
];

export function Navbar() {
  const { user } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-surface-border bg-surface-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          aria-label="BuyWise Home"
          className="inline-flex items-center"
        >
          <BuyWiseLogo size="md" />
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'text-xs font-medium transition-colors',
                  isActive
                    ? 'text-ink-primary'
                    : 'text-ink-muted hover:text-ink-primary'
                )
              }
            >
              {({ isActive }) => (
                <span aria-current={isActive ? 'page' : undefined}>{link.label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to OLED dark theme'}
            title={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to OLED dark theme'}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-surface-border text-ink-muted hover:text-ink-primary hover:bg-surface-elevated transition-colors"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <div className="hidden sm:flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to="/wishlist"
                  aria-label="Wishlist"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-surface-border text-ink-muted hover:text-ink-primary"
                >
                  <Heart className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/notifications"
                  aria-label="Notifications"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-surface-border text-ink-muted hover:text-ink-primary"
                >
                  <Bell className="h-3.5 w-3.5" />
                </Link>
                <Link to="/dashboard">
                  <Button variant="outline" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button variant="ghost" size="sm">
                    Profile
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex md:hidden h-8 w-8 items-center justify-center rounded-md border border-surface-border text-ink-primary"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-surface-border bg-surface-bg px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'block rounded-md px-3 py-2 text-xs font-medium',
                  isActive ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted hover:text-ink-primary'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-2 mt-2 border-t border-surface-border flex gap-2">
            {user ? (
              <>
                <Link to="/dashboard" className="flex-1">
                  <Button variant="outline" className="w-full" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <Link to="/profile" className="flex-1">
                  <Button variant="outline" className="w-full" size="sm">
                    Profile
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="flex-1">
                  <Button variant="outline" className="w-full" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup" className="flex-1">
                  <Button className="w-full" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
