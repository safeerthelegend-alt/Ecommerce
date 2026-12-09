'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { PRODUCTS, formatPKR } from '@/lib/catalog';

interface SiteHeaderProps {
  onSearchAction?: () => void;
}

export function SiteHeader({ onSearchAction }: SiteHeaderProps) {
  const pathname = usePathname();
  const { cartCount, wishlistCount, user } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();
  const searchMatches = trimmed
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          p.gender.toLowerCase().includes(trimmed)
      ).slice(0, 4)
    : [];

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const handleSearchClick = () => {
    setDrawerOpen(false);
    if (onSearchAction) {
      onSearchAction();
      return;
    }
    setSearchOpen((prev) => !prev);
  };

  const desktopLinks = [
    { href: '/', label: 'Home', active: pathname === '/' },
    { href: '/men', label: 'Men', active: pathname === '/men' },
    { href: '/women', label: 'Women', active: pathname === '/women' },
    { href: '/#new-arrivals', label: 'New Arrivals', active: false },
    { href: '/#private-sale', label: 'Sale', active: false, accent: true },
  ];

  const drawerLinks = [
    { href: '/', label: 'Home', active: pathname === '/' },
    { href: '/men', label: 'Men', active: pathname === '/men' },
    { href: '/women', label: 'Women', active: pathname === '/women' },
    { href: '/#new-arrivals', label: 'New Arrivals', active: false },
    { href: '/#private-sale', label: 'Sale', active: false, accent: true },
    { href: '/#about-sevre', label: 'About', active: false },
    { href: '/#footer-support', label: 'Contact', active: false },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark on Left */}
          <Link
            href="/"
            className="font-headline text-[20px] sm:text-headline-md tracking-widest uppercase text-light-on-surface whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center"
          >
            SÉVRE
          </Link>

          {/* Zone 2: Desktop Primary Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
            {desktopLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`font-label text-label-md uppercase whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 border-b ${
                  link.active
                    ? 'text-light-on-surface border-light-primary'
                    : link.accent
                    ? 'text-light-secondary border-transparent hover:text-light-on-surface'
                    : 'text-light-on-surface-variant border-transparent hover:text-light-on-surface'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Search, Cart, Desktop Account & Mobile Hamburger on Right */}
          <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label="Search catalog"
              aria-expanded={searchOpen}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-150"
            >
              <Search className="w-5 h-5" strokeWidth={1.6} />
            </button>

            <Link
              href="/bag"
              aria-label={`Shopping Bag (${cartCount} items)`}
              className={`relative inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-light-on-surface transition-colors duration-150 ${
                pathname === '/bag' ? 'bg-light-surface-container' : 'hover:bg-light-surface-container'
              }`}
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.6} />
              <span className="absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-light-primary text-light-on-primary font-label text-[10px] leading-none flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </Link>

            <Link
              href="/account"
              aria-label={user ? `Account (${user.name})` : 'Sign in or register'}
              className={`hidden lg:inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-light-on-surface transition-colors duration-150 ${
                pathname === '/account' ? 'bg-light-surface-container' : 'hover:bg-light-surface-container'
              }`}
            >
              <User className="w-5 h-5" strokeWidth={1.6} />
            </Link>

            <button
              type="button"
              aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={drawerOpen}
              onClick={() => {
                setSearchOpen(false);
                setDrawerOpen((prev) => !prev);
              }}
              className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-150"
            >
              {drawerOpen ? <X className="w-5 h-5" strokeWidth={1.7} /> : <Menu className="w-5 h-5" strokeWidth={1.7} />}
            </button>
          </div>
        </div>

        {/* Inline Search Bar Drawer */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="border-t border-light-outline-variant bg-light-surface-container-lowest px-4 md:px-8 py-3.5"
            >
              <div className="max-w-3xl mx-auto flex items-center gap-3">
                <Search className="w-5 h-5 text-light-on-surface-variant shrink-0" strokeWidth={1.6} />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search wool coats, silk dresses, cashmere..."
                  className="flex-1 min-h-[44px] bg-transparent border-none text-base md:text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  aria-label="Close search"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {trimmed && (
                <div className="max-w-3xl mx-auto mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
                  {searchMatches.length > 0 ? (
                    searchMatches.map((m) => (
                      <Link
                        key={m.id}
                        href={`/product/${m.id}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 p-2 min-h-[56px] hover:bg-light-surface-container transition-colors"
                      >
                        <div className="relative w-12 h-16 bg-light-surface-container-low shrink-0 overflow-hidden">
                          <Image
                            src={m.image}
                            alt={m.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-light-on-surface truncate">
                            {m.name}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                            {formatPKR(m.price)}
                          </p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p className="font-body text-body-sm text-light-on-surface-variant col-span-2 py-2">
                      No garments match &ldquo;{query}&rdquo;.
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Slide-Out Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation drawer">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-light-primary/45 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 right-0 bottom-0 w-[min(86vw,340px)] bg-light-surface-container-lowest border-l border-light-outline-variant flex flex-col justify-between shadow-2xl"
            >
              <div className="flex flex-col overflow-y-auto">
                <div className="h-14 px-5 flex items-center justify-between border-b border-light-outline-variant shrink-0">
                  <span className="font-headline text-[20px] tracking-widest uppercase text-light-on-surface">
                    SÉVRE
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav aria-label="Mobile Navigation" className="px-5 py-4 flex flex-col">
                  {drawerLinks.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`min-h-[48px] flex items-center justify-between border-b border-light-outline-variant/60 font-label text-label-md uppercase tracking-wider transition-colors ${
                        link.active
                          ? 'text-light-on-surface'
                          : link.accent
                          ? 'text-light-secondary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-4 h-4 opacity-60" />
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="p-5 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-2.5 shrink-0">
                <Link
                  href="/wishlist"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-[44px] px-4 bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between font-label text-label-md uppercase text-light-on-surface"
                >
                  <span className="inline-flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    Wishlist
                  </span>
                  <span className="tabular-nums text-light-on-surface-variant">{wishlistCount}</span>
                </Link>

                <Link
                  href="/account"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-[44px] px-4 bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between font-label text-label-md uppercase text-light-on-surface"
                >
                  <span className="inline-flex items-center gap-2">
                    <User className="w-4 h-4" />
                    {user ? user.name : 'Sign In / Join'}
                  </span>
                  <ArrowRight className="w-4 h-4 opacity-60" />
                </Link>

                <Link
                  href="/bag"
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-[48px] px-4 bg-light-primary text-light-on-primary flex items-center justify-between font-label text-label-md uppercase"
                >
                  <span>Shopping Bag</span>
                  <span className="tabular-nums">{cartCount} items</span>
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
