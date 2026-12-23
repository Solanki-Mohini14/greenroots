import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Heart, User, ShoppingBag, Menu, X, Leaf, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/shop?type=plant', label: 'Plants' },
  { to: '/shop?type=seed', label: 'Seeds' },
  { to: '/plant-care', label: 'Plant Care' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { user } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F6EF]/95 backdrop-blur-md border-b border-[#D8CEB9]/70">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2 text-[#10291F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173D2C] rounded"
        >
          <Leaf className="w-6 h-6 text-[#173D2C]" strokeWidth={1.75} />
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight">GreenRoots</span>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-[#10291F] border-[#173D2C]'
                    : 'text-[#292D29]/80 border-transparent hover:text-[#173D2C] hover:border-[#A0B49A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center">
              <input
                type="search"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search plants, seeds..."
                className="w-48 lg:w-56 px-3 py-1.5 text-sm bg-[#FFFFFF] border border-[#D8CEB9] rounded-l-md focus:outline-none focus:border-[#173D2C]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-[#173D2C] text-[#F8F6EF] text-sm rounded-r-md hover:bg-[#10291F]"
                aria-label="Run search"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="ml-1.5 p-1.5 text-[#292D29]/70 hover:text-[#10291F]"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-10 h-10 flex items-center justify-center rounded-md text-[#292D29] hover:bg-[#EEECE1] transition-colors"
              aria-label="Search catalog"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
          )}

          <Link
            to={user ? '/account?tab=wishlist' : '/login'}
            className="hidden sm:flex relative w-10 h-10 items-center justify-center rounded-md text-[#292D29] hover:bg-[#EEECE1] transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.75} />
            {user && user.wishlist?.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#173D2C] text-[#F8F6EF] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {user.wishlist.length}
              </span>
            )}
          </Link>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#10291F] text-[#F8F6EF] text-xs font-medium hover:bg-[#173D2C] transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#A0B49A]" />
              <span>Admin</span>
            </Link>
          )}

          <Link
            to={user ? '/account' : '/login'}
            className="w-10 h-10 flex items-center justify-center rounded-md text-[#292D29] hover:bg-[#EEECE1] transition-colors"
            aria-label={user ? 'My Account' : 'Sign In'}
            title={user ? user.name : 'Sign In'}
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            className="relative w-10 h-10 flex items-center justify-center rounded-md text-[#292D29] hover:bg-[#EEECE1] transition-colors"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
            {itemCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#173D2C] text-[#F8F6EF] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-md text-[#292D29] hover:bg-[#EEECE1]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#D8CEB9] bg-[#F8F6EF] px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search plants, seeds, pots..."
              className="flex-1 px-3 py-2 text-sm bg-[#FFFFFF] border border-[#D8CEB9] rounded-md focus:outline-none focus:border-[#173D2C]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
            >
              Search
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-md bg-[#EEECE1]/70 text-sm font-medium text-[#10291F] hover:bg-[#EEECE1]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-md bg-[#EEECE1]/70 text-sm font-medium text-[#10291F]"
            >
              Cart ({itemCount})
            </Link>
            <Link
              to={user ? '/account' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-md bg-[#173D2C] text-sm font-medium text-[#F8F6EF]"
            >
              {user ? 'My Account' : 'Sign In'}
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="col-span-2 px-3 py-2.5 rounded-md bg-[#10291F] text-sm font-medium text-[#F8F6EF] text-center"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
