import { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Search, User, Menu, X, Heart, LayoutDashboard, LogOut, Package } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useRouter, buildPath } from '@/lib/router';

export function Header() {
  const { profile, signOut } = useAuth();
  const { totalItems, setIsOpen } = useCart();
  const { navigate, route } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setUserMenuOpen(false);
    setMobileOpen(false);
  }, [route]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(buildPath('shop', { q: searchValue.trim() }));
      setSearchValue('');
    }
  }

  const navLinks = [
    { label: 'Shop All', path: buildPath('shop') },
    { label: 'Abstract', path: buildPath('shop', { category: 'abstract' }) },
    { label: 'Landscape', path: buildPath('shop', { category: 'landscape' }) },
    { label: 'Portraits', path: buildPath('shop', { category: 'portraits' }) },
    { label: 'About', path: buildPath('about') },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-cream-50/85 backdrop-blur-md shadow-sm shadow-ink-900/5'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Logo */}
            <button onClick={() => navigate(buildPath(''))} className="shrink-0">
              <Logo />
            </button>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.path}
                  className="rounded-full px-4 py-2 text-sm font-medium text-ink-600 transition-colors hover:bg-blush-100/60 hover:text-blush-600"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Search (desktop) */}
            <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-xs">
              <div className="relative w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" size={18} />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search paintings..."
                  className="w-full rounded-full border border-ink-200 bg-white/70 py-2 pl-10 pr-4 text-sm text-ink-600 placeholder:text-ink-300 transition-colors focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                />
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-1.5">
              {profile && (
                <button
                  onClick={() => navigate(buildPath('favorites'))}
                  className="hidden sm:flex rounded-full p-2.5 text-ink-500 transition-colors hover:bg-blush-100/60 hover:text-blush-500"
                  aria-label="Favorites"
                >
                  <Heart size={20} />
                </button>
              )}

              <button
                onClick={() => setIsOpen(true)}
                className="relative rounded-full p-2.5 text-ink-500 transition-colors hover:bg-teal-100/60 hover:text-teal-600"
                aria-label="Cart"
              >
                <ShoppingBag size={20} />
                {totalItems > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blush-500 px-1 text-[10px] font-bold text-white animate-scaleIn">
                    {totalItems}
                  </span>
                )}
              </button>

              {profile ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className="flex items-center gap-2 rounded-full border border-ink-200 bg-white/70 py-1.5 pl-1.5 pr-3 transition-colors hover:border-teal-400"
                  >
                    {profile.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.full_name}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-100 text-teal-600">
                        <User size={16} />
                      </div>
                    )}
                    <span className="hidden sm:block text-sm font-medium text-ink-600 max-w-[100px] truncate">
                      {profile.full_name.split(' ')[0]}
                    </span>
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 animate-scaleIn rounded-2xl border border-ink-100 bg-white p-2 shadow-xl shadow-ink-900/10">
                      <div className="px-3 py-2 border-b border-ink-100 mb-1">
                        <p className="text-sm font-semibold text-ink-700 truncate">{profile.full_name}</p>
                        <p className="text-xs text-ink-400 capitalize">{profile.role}</p>
                      </div>
                      <MenuItem icon={<Package size={16} />} label="My Orders" onClick={() => navigate(buildPath('orders'))} />
                      <MenuItem icon={<Heart size={16} />} label="Favorites" onClick={() => navigate(buildPath('favorites'))} />
                      <MenuItem icon={<User size={16} />} label="My Account" onClick={() => navigate(buildPath('account'))} />
                      {profile.role === 'seller' && (
                        <MenuItem icon={<LayoutDashboard size={16} />} label="Seller Dashboard" onClick={() => navigate(buildPath('seller'))} />
                      )}
                      {profile.role === 'buyer' && (
                        <MenuItem
                          icon={<LayoutDashboard size={16} />}
                          label="Become a Seller"
                          onClick={() => navigate(buildPath('account'))}
                        />
                      )}
                      <div className="my-1 border-t border-ink-100" />
                      <MenuItem
                        icon={<LogOut size={16} />}
                        label="Sign Out"
                        onClick={() => signOut().then(() => navigate(buildPath('')))}
                        danger
                      />
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => navigate(buildPath('signin'))}
                  className="hidden sm:inline-flex btn-primary !py-2 !px-5"
                >
                  Sign In
                </button>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="lg:hidden rounded-full p-2.5 text-ink-500 transition-colors hover:bg-ink-100"
                aria-label="Menu"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden animate-fadeUp border-t border-ink-100 bg-cream-50/95 backdrop-blur-md">
            <nav className="mx-auto max-w-7xl px-4 py-4 space-y-1">
              <form onSubmit={handleSearch} className="mb-3">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" size={18} />
                  <input
                    type="text"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    placeholder="Search paintings..."
                    className="w-full rounded-full border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm"
                  />
                </div>
              </form>
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.path}
                  className="block rounded-xl px-4 py-2.5 text-sm font-medium text-ink-600 transition-colors hover:bg-blush-100/60 hover:text-blush-600"
                >
                  {link.label}
                </a>
              ))}
              {!profile && (
                <a
                  href={buildPath('signin')}
                  className="block rounded-xl bg-blush-500 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign In
                </a>
              )}
            </nav>
          </div>
        )}
      </header>
      <div className="h-16" />
    </>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
        danger
          ? 'text-blush-600 hover:bg-blush-50'
          : 'text-ink-600 hover:bg-teal-50 hover:text-teal-700'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
