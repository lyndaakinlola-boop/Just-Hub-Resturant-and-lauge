import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/menu', label: 'Services & Menu' },
  { to: '/events', label: 'Events & Lounge' },
  { to: '/order', label: 'Order Food' },
  { to: '/contact', label: 'Contact Us' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, setDrawerOpen } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-[#C5A46D]/25 bg-[#541E2B]/95 text-white backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setMobileOpen(false)} aria-label="Just Eat Restaurant & Lounge Home">
          <BrandLogo variant="light" size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium tracking-wide transition-colors pb-1 border-b-2 ${
                  isActive
                    ? 'border-[#C5A46D] text-[#C5A46D]'
                    : 'border-transparent text-[#F8F3EB]/90 hover:text-[#C5A46D]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/60 bg-[#722F3E]/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#F8F3EB] transition hover:bg-[#C5A46D] hover:text-[#25201F]"
            aria-label="Open Order Cart"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C5A46D] px-1.5 text-[11px] font-bold text-[#25201F]">
                {totalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-white/20 p-2 text-[#F8F3EB] hover:border-[#C5A46D] lg:hidden"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#C5A46D]/20 bg-[#541E2B] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#722F3E] text-[#C5A46D]'
                      : 'text-[#F8F3EB] hover:bg-[#722F3E]/50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-3 flex items-center gap-2 border-t border-white/15 pt-3">
              <Link
                to="/events"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-[#C5A46D] px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-[#25201F]"
              >
                Book Lounge
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
