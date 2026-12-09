'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowRight, Star } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ProductCard } from '@/components/ProductCard';
import { QuickViewModal } from '@/components/QuickViewModal';
import {
  HERO_IMAGE,
  FEATURED_CAPSULES,
  PRODUCTS,
  HOMEPAGE_ARRIVAL_IDS,
  Product,
} from '@/lib/catalog';

const TESTIMONIALS = [
  {
    name: 'Camille Moreau',
    location: 'Paris — Verified Buyer',
    quote:
      '“The drape on the champagne silk midi dress rivals couture houses at three times the price. Effortless from gallery opening to dinner.”',
  },
  {
    name: 'Julian Vance',
    location: 'New York — Verified Buyer',
    quote:
      '“Finally a heavyweight hoodie and wool cropped jacket that hold their architectural shape after months of daily wear.”',
  },
  {
    name: 'Elena Lindqvist',
    location: 'London — Verified Buyer',
    quote:
      '“Express delivery arrived in 48 hours in plastic-free linen garment bags. The double-breasted blazer fits true to size.”',
  },
];

export function HomeClient() {
  const [arrivalFilter, setArrivalFilter] = useState<'all' | 'women' | 'men'>('all');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterFeedback, setNewsletterFeedback] = useState<string | null>(null);

  const coreProducts = PRODUCTS.filter((p) => HOMEPAGE_ARRIVAL_IDS.includes(p.id));
  const arrivals = coreProducts
    .filter((p) => arrivalFilter === 'all' || p.gender === arrivalFilter)
    .slice(0, 4);

  const trendingProducts = coreProducts.filter((p) => p.trending).slice(0, 4);
  const bestSellerProducts = coreProducts.filter((p) => p.bestseller).slice(0, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) return;
    setNewsletterFeedback(
      `Welcome to SÉVRE Atelier. Your 10% privilege code (WELCOME10) has been sent to ${newsletterEmail.trim()}.`
    );
    setNewsletterEmail('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface overflow-x-clip">
      <SiteHeader />

      <main className="flex-1">
        {/* 1. Hero Section (Mobile-First Scrim & Touch Targets) */}
        <section className="relative w-full min-h-[460px] sm:min-h-[540px] lg:min-h-[640px] flex items-end sm:items-center bg-light-surface-container-high overflow-hidden">
          <Image
            src={HERO_IMAGE}
            alt="SÉVRE Autumn Winter Collection"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-light-surface/95 via-light-surface/70 to-light-surface/20 sm:bg-gradient-to-r sm:from-light-surface/95 sm:via-light-surface/65 sm:to-transparent" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10 sm:py-16">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl flex flex-col gap-3.5 sm:gap-6"
            >
              <p className="font-label text-label-sm sm:text-label-md uppercase tracking-widest text-light-secondary">
                Autumn / Winter Atelier
              </p>
              <h1 className="font-display text-display-lg-mobile sm:text-display-md md:text-display-lg text-light-on-surface text-balance">
                Discover Your Style
              </h1>
              <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant text-pretty max-w-md">
                Elevate Your Everyday Fashion with architectural silhouettes, natural fibers, and timeless monochrome tailoring.
              </p>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <Link
                  href="/men"
                  className="inline-flex flex-1 sm:flex-none items-center justify-center min-h-[46px] bg-light-primary text-light-on-primary px-6 sm:px-8 py-3 rounded-none font-label text-label-md sm:text-label-lg uppercase transition-colors duration-150 hover:bg-light-primary-container whitespace-nowrap"
                >
                  Shop Men
                </Link>
                <Link
                  href="/women"
                  className="inline-flex flex-1 sm:flex-none items-center justify-center min-h-[46px] bg-light-surface-container-lowest text-light-on-surface border border-light-primary px-6 sm:px-8 py-3 rounded-none font-label text-label-md sm:text-label-lg uppercase transition-colors duration-150 hover:bg-light-surface-container whitespace-nowrap"
                >
                  Shop Women
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. Featured Collections (Horizontal Scrollable on Mobile, 3-Col Grid on Desktop) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
            <div>
              <h2 className="font-headline text-[26px] leading-[32px] sm:text-headline-lg text-light-on-surface">
                Featured Collections
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant mt-1">
                Curated capsules crafted from Italian wool, organic poplin, and brushed cashmere.
              </p>
            </div>
            <Link
              href="/women"
              className="font-label text-label-sm sm:text-label-md uppercase text-light-on-surface border-b border-light-primary pb-1 self-start md:self-auto whitespace-nowrap min-h-[36px] inline-flex items-center"
            >
              Explore All Capsules
            </Link>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-4 px-4 pb-2 no-scrollbar md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
            {FEATURED_CAPSULES.map((capsule) => (
              <Link
                key={capsule.title}
                href={capsule.href}
                className="group w-[74vw] sm:w-[46vw] md:w-auto shrink-0 snap-start flex flex-col bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden transition-colors duration-150 hover:border-light-primary"
              >
                <div className="relative aspect-[3/4] bg-light-surface-container-low overflow-hidden">
                  <Image
                    src={capsule.image}
                    alt={capsule.alt}
                    fill
                    sizes="(max-width: 767px) 74vw, 33vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface truncate">
                      {capsule.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {capsule.subtitle}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-light-on-surface shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. New Arrivals (2-Column Grid on Mobile) */}
        <section
          id="new-arrivals"
          className="bg-light-surface-container-low py-12 sm:py-16 border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10 px-1 sm:px-0">
              <div>
                <h2 className="font-headline text-[26px] leading-[32px] sm:text-headline-lg text-light-on-surface">
                  New Arrivals
                </h2>
                <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant mt-1">
                  Freshly landed seasonal pieces for men and women.
                </p>
              </div>
              <div className="flex items-center gap-2 sm:gap-4">
                {(['all', 'women', 'men'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setArrivalFilter(tab)}
                    className={`min-h-[44px] px-2 font-label text-label-md uppercase border-b-2 transition-colors whitespace-nowrap ${
                      arrivalFilter === tab
                        ? 'border-light-primary text-light-on-surface'
                        : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab === 'all' ? 'All' : tab === 'women' ? 'Women' : 'Men'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 items-stretch">
              {arrivals.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4. Special Discount Promotional Banner */}
        <section id="private-sale" className="bg-light-primary text-light-on-primary py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8">
            <div className="flex flex-col gap-2.5 sm:gap-3 max-w-xl">
              <span className="inline-block self-start bg-light-secondary-container text-light-on-secondary-container px-3 py-1 font-label text-label-sm uppercase">
                Seasonal Archive Offer
              </span>
              <h2 className="font-display text-display-md-mobile sm:text-display-md text-light-on-primary text-balance">
                Up to 30% Off Selected Tailoring
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-light-inverse-primary">
                Complimentary express shipping on orders over PKR 25,000. Use code ATELIER30 at checkout.
              </p>
            </div>
            <div className="w-full md:w-auto flex items-center">
              <Link
                href="/women"
                className="w-full md:w-auto min-h-[46px] inline-flex items-center justify-center bg-light-surface-container-lowest text-light-on-surface px-7 py-3 font-label text-label-lg uppercase hover:bg-light-secondary-container transition-colors duration-150 whitespace-nowrap"
              >
                Shop Archive Sale
              </Link>
            </div>
          </div>
        </section>

        {/* 5. Trending Products Section */}
        <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex items-end justify-between gap-4 mb-6 sm:mb-10 px-1 sm:px-0">
            <div>
              <h2 className="font-headline text-[26px] leading-[32px] sm:text-headline-lg text-light-on-surface">
                Trending Now
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant mt-1">
                Seasonal silhouettes currently sought after across the atelier.
              </p>
            </div>
            <Link
              href="/women"
              className="font-label text-label-sm sm:text-label-md uppercase text-light-on-surface border-b border-light-primary pb-1 whitespace-nowrap shrink-0"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 items-stretch">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>

        {/* 6. Best Sellers Section */}
        <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pb-12 sm:pb-16 pt-4 border-t border-light-outline-variant">
          <div className="flex items-end justify-between gap-4 mb-6 sm:mb-10 pt-8 sm:pt-10 px-1 sm:px-0">
            <div>
              <h2 className="font-headline text-[26px] leading-[32px] sm:text-headline-lg text-light-on-surface">
                Best Sellers
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant mt-1">
                Most-loved wardrobe foundations selected by our global community.
              </p>
            </div>
            <Link
              href="/men"
              className="font-label text-label-sm sm:text-label-md uppercase text-light-on-surface border-b border-light-primary pb-1 whitespace-nowrap shrink-0"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 items-stretch">
            {bestSellerProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>

        {/* 7. Client Perspectives (Horizontal Rail on Mobile, 3-Col Grid on Desktop) */}
        <section
          id="about-sevre"
          className="bg-light-surface-container-low border-t border-light-outline-variant py-12 sm:py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-6 sm:mb-10 max-w-xl">
              <h2 className="font-headline text-[26px] leading-[32px] sm:text-headline-lg text-light-on-surface">
                Client Perspectives
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant mt-1">
                Verified reviews from clients wearing SÉVRE across Paris, London, and New York.
              </p>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-4 px-4 pb-2 no-scrollbar md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible items-stretch">
              {TESTIMONIALS.map((item) => (
                <article
                  key={item.name}
                  className="w-[82vw] sm:w-[54vw] md:w-auto shrink-0 snap-start bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <div
                      className="flex items-center gap-0.5 text-light-on-surface"
                      aria-label="5 out of 5 stars"
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-light-on-surface text-light-on-surface"
                        />
                      ))}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface text-pretty">
                      {item.quote}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-light-outline-variant">
                    <p className="font-title text-title-md text-light-on-surface">{item.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {item.location}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Newsletter Subscription */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="bg-light-secondary-container p-6 sm:p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
            <div className="max-w-lg flex flex-col gap-2">
              <h2 className="font-headline text-[26px] leading-[32px] sm:text-headline-lg text-light-on-secondary-container">
                Join the Private Atelier List
              </h2>
              <p className="font-body text-body-sm sm:text-body-md text-light-on-secondary-container">
                Receive early access to seasonal lookbooks, archive drops, and 10% off your first order.
              </p>
            </div>
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col sm:flex-row items-stretch gap-3 w-full max-w-md"
            >
              <input
                type="email"
                required
                autoComplete="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="flex-1 min-h-[48px] bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3 text-base md:text-body-md text-light-on-surface placeholder:text-light-on-surface-variant rounded-none focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[48px] bg-light-primary text-light-on-primary px-7 py-3 font-label text-label-lg uppercase hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
          {newsletterFeedback && (
            <p className="mt-3 font-body text-body-sm text-light-on-surface">
              {newsletterFeedback}
            </p>
          )}
        </section>
      </main>

      <SiteFooter />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
