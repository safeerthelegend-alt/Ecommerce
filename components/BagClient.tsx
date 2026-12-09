'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { useStore } from '@/components/StoreProvider';
import { formatPKR } from '@/lib/catalog';

export function BagClient() {
  const {
    cart,
    cartCount,
    promoCode,
    updateQty,
    removeItem,
    restoreSampleBag,
    applyPromoCode,
    clearPromoCode,
    getItemImage,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoStatus, setPromoStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discountRate = promoCode === 'ATELIER30' ? 0.3 : promoCode === 'WELCOME10' ? 0.1 : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const discountedSubtotal = subtotal - discountAmount;
  const shipping = discountedSubtotal > 0 && discountedSubtotal < 25000 ? 1500 : 0;
  const total = discountedSubtotal + shipping;

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    setPromoStatus(res);
    if (res.ok) setPromoInput('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface overflow-x-clip">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 w-full">
        <div className="border-b border-light-outline-variant pb-5 sm:pb-6 mb-6 sm:mb-8 flex items-end justify-between gap-4 px-1 sm:px-0">
          <div>
            <p className="font-label text-label-sm uppercase text-light-on-surface-variant mb-2">
              <Link href="/" className="hover:underline">
                Home
              </Link>{' '}
              / Shopping Bag
            </p>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              Your Shopping Bag
            </h1>
          </div>
          <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
            {cartCount} {cartCount === 1 ? 'item' : 'items'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10">
          {/* Cart Items (8 cols) */}
          <section className="lg:col-span-8 flex flex-col gap-4">
            {cart.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant p-8 sm:p-12 text-center flex flex-col items-center gap-4">
                <ShoppingBag className="w-10 h-10 text-light-on-surface-variant" strokeWidth={1.4} />
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Your shopping bag is empty
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-sm">
                  Explore our Men&apos;s and Women&apos;s collections to add tailored essentials.
                </p>
                <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 pt-2">
                  <Link
                    href="/women"
                    className="min-h-[46px] inline-flex items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-md uppercase hover:bg-light-primary-container transition-colors"
                  >
                    Shop Women
                  </Link>
                  <button
                    type="button"
                    onClick={restoreSampleBag}
                    className="min-h-[46px] border border-light-outline-variant px-6 py-3 font-label text-label-md uppercase text-light-on-surface hover:bg-light-surface-container transition-colors"
                  >
                    Restore Sample Items
                  </button>
                </div>
              </div>
            ) : (
              cart.map((item, idx) => (
                <article
                  key={`${item.id}-${item.size}-${item.color}`}
                  className="bg-light-surface-container-lowest border border-light-outline-variant p-3.5 sm:p-5 flex gap-3.5 sm:gap-5 items-start"
                >
                  {/* Image on the Left */}
                  <Link
                    href={`/product/${item.id}`}
                    className="relative w-20 sm:w-24 aspect-[3/4] bg-light-surface-container-low overflow-hidden shrink-0"
                  >
                    <Image
                      src={getItemImage(item.id)}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </Link>

                  {/* Product Info & Controls on the Right */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/product/${item.id}`}
                          className="font-title text-[14px] sm:text-title-md text-light-on-surface hover:underline line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                          Size: {item.size} · {item.color}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        aria-label={`Remove ${item.name}`}
                        className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-light-on-surface-variant hover:text-light-error transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center border border-light-outline-variant">
                        <button
                          type="button"
                          onClick={() => updateQty(idx, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-11 h-11 flex items-center justify-center hover:bg-light-surface-container transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-9 text-center font-body text-body-md tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(idx, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-11 h-11 flex items-center justify-center hover:bg-light-surface-container transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-right tabular-nums">
                        <p className="font-title text-[14px] sm:text-title-md text-light-on-surface">
                          {formatPKR(item.price * item.qty)}
                        </p>
                        {item.qty > 1 && (
                          <p className="font-body text-[11px] text-light-on-surface-variant">
                            {formatPKR(item.price)} each
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>

          {/* Order Summary (4 cols) */}
          <aside className="lg:col-span-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
              <h2 className="font-headline text-headline-md text-light-on-surface border-b border-light-outline-variant pb-3">
                Order Summary
              </h2>

              <div className="flex flex-col gap-3 font-body text-body-md tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-light-on-surface-variant">Subtotal</span>
                  <span className="text-light-on-surface">{formatPKR(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-light-secondary">
                    <span>Privilege ({promoCode})</span>
                    <span>-{formatPKR(discountAmount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-light-on-surface-variant">Estimated Shipping</span>
                  <span className="text-light-on-surface">
                    {subtotal === 0
                      ? 'PKR 0'
                      : shipping === 0
                      ? 'Complimentary'
                      : formatPKR(shipping)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-light-outline-variant pt-3 font-semibold">
                  <span className="text-light-on-surface">Total</span>
                  <span className="font-title text-title-lg text-light-on-surface">
                    {formatPKR(total)}
                  </span>
                </div>
              </div>

              {/* Promo Code Form */}
              <form onSubmit={handlePromoSubmit} className="flex flex-col gap-2 pt-1">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Privilege code (ATELIER30)"
                    aria-label="Promo code"
                    className="flex-1 min-w-0 min-h-[44px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-base sm:text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant rounded-none focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] border border-light-primary px-4 py-2 font-label text-label-sm uppercase text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
                  >
                    Apply
                  </button>
                </div>
                {promoCode && (
                  <div className="flex items-center justify-between text-body-sm text-light-secondary">
                    <span>Applied: {promoCode}</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearPromoCode();
                        setPromoStatus(null);
                      }}
                      className="min-h-[36px] underline hover:text-light-on-surface"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {promoStatus && !promoStatus.ok && (
                  <p className="text-body-sm text-light-error">{promoStatus.message}</p>
                )}
              </form>

              <Link
                href="/checkout"
                className={`w-full min-h-[48px] inline-flex items-center justify-center text-center py-3.5 font-label text-label-lg uppercase transition-colors duration-150 ${
                  cart.length === 0
                    ? 'bg-light-outline-variant text-light-on-surface-variant pointer-events-none'
                    : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                }`}
              >
                Proceed to Checkout
              </Link>

              <Link
                href="/women"
                className="w-full min-h-[44px] inline-flex items-center justify-center text-center border border-light-outline-variant py-3 font-label text-label-md uppercase text-light-on-surface hover:bg-light-surface-container transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      </main>

      <div className="mt-10 sm:mt-12">
        <SiteFooter />
      </div>
    </div>
  );
}
