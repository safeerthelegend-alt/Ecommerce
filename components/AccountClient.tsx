'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Heart, ShoppingBag, User } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { useStore } from '@/components/StoreProvider';

export function AccountClient() {
  const { user, wishlistCount, cartCount, signInUser, signOutUser } = useStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name to create an account.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError(null);
    const derivedName =
      mode === 'signup'
        ? name.trim()
        : email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    signInUser({ name: derivedName, email: email.trim() });
    setPassword('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface overflow-x-clip">
      <SiteHeader />

      <main className="flex-1 max-w-2xl mx-auto px-3 sm:px-6 py-8 sm:py-12 w-full">
        <p className="font-label text-label-sm uppercase text-light-on-surface-variant mb-3 px-1 sm:px-0">
          <Link href="/" className="hover:underline">
            Home
          </Link>{' '}
          / Atelier Account
        </p>

        {user ? (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex items-center gap-4 border-b border-light-outline-variant pb-5">
              <div className="w-12 h-12 rounded-full bg-light-surface-container flex items-center justify-center text-light-on-surface shrink-0">
                <User className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-headline-lg text-light-on-surface truncate">
                  {user.name}
                </h1>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/wishlist"
                className="min-h-[56px] border border-light-outline-variant p-4 flex items-center justify-between hover:border-light-primary transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 font-label text-label-md uppercase text-light-on-surface">
                  <Heart className="w-4 h-4" />
                  Saved Wishlist
                </span>
                <span className="font-title text-title-md tabular-nums">{wishlistCount}</span>
              </Link>

              <Link
                href="/bag"
                className="min-h-[56px] border border-light-outline-variant p-4 flex items-center justify-between hover:border-light-primary transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 font-label text-label-md uppercase text-light-on-surface">
                  <ShoppingBag className="w-4 h-4" />
                  Shopping Bag
                </span>
                <span className="font-title text-title-md tabular-nums">{cartCount}</span>
              </Link>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/checkout"
                className="flex-1 min-h-[48px] inline-flex items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-md uppercase hover:bg-light-primary-container transition-colors"
              >
                Proceed to Checkout
              </Link>
              <button
                type="button"
                onClick={signOutUser}
                className="min-h-[48px] border border-light-outline-variant px-6 py-3 font-label text-label-md uppercase text-light-on-surface hover:bg-light-surface-container transition-colors"
              >
                Sign Out
              </button>
            </div>
          </section>
        ) : (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-8 flex flex-col gap-6">
            <div>
              <h1 className="font-display text-display-md-mobile sm:text-display-md text-light-on-surface">
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </h1>
              <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant mt-1">
                {mode === 'login'
                  ? 'Access your saved pieces, sizing preferences, and express checkout.'
                  : 'Join SÉVRE Atelier for private archive drops and streamlined checkout.'}
              </p>
            </div>

            <div className="grid grid-cols-2 border border-light-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`min-h-[44px] font-label text-label-md uppercase transition-colors ${
                  mode === 'login'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`min-h-[44px] font-label text-label-md uppercase transition-colors ${
                  mode === 'signup'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {mode === 'signup' && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md uppercase text-light-on-surface">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Claire Laurent"
                    className="min-h-[48px] bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:border-light-primary focus:outline-none"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md uppercase text-light-on-surface">
                  Email Address *
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="claire@sevre.studio"
                  className="min-h-[48px] bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md uppercase text-light-on-surface">
                  Password *
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full min-h-[48px] bg-light-surface-container-lowest border border-light-outline-variant pl-3.5 pr-12 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-0 top-0 bottom-0 w-12 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              {error && (
                <p
                  role="alert"
                  className="font-body text-body-sm text-light-error bg-light-error-container p-3"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] mt-1 bg-light-primary text-light-on-primary py-3.5 font-label text-label-lg uppercase hover:bg-light-primary-container transition-colors duration-150"
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </section>
        )}
      </main>

      <div className="mt-10 sm:mt-12">
        <SiteFooter />
      </div>
    </div>
  );
}
