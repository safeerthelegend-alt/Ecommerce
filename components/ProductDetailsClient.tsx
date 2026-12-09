'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart, Minus, Plus, Star, X } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { useStore } from '@/components/StoreProvider';
import { Product, PRODUCTS, formatPKR } from '@/lib/catalog';

interface ProductDetailsClientProps {
  product: Product;
}

export function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const wished = wishlist.includes(product.id);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] || product.sizes[0]);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const mobileGalleryRef = useRef<HTMLDivElement>(null);
  const inlineCtaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = inlineCtaRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const handleMobileGalleryScroll = () => {
    const el = mobileGalleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeImageIndex && idx >= 0 && idx < product.gallery.length) {
      setActiveImageIndex(idx);
    }
  };

  const scrollToSlide = (idx: number) => {
    setActiveImageIndex(idx);
    const el = mobileGalleryRef.current;
    if (el) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
    }
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  const relatedPieces = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product.id, selectedSize, selectedColor, qty);
    router.push('/checkout');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface overflow-x-clip">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 w-full pb-24 lg:pb-10">
        <nav
          aria-label="Breadcrumb"
          className="font-label text-label-sm uppercase text-light-on-surface-variant mb-5 sm:mb-8 px-1 sm:px-0 truncate"
        >
          <Link href="/" className="hover:underline">
            Home
          </Link>{' '}
          /{' '}
          <Link
            href={product.gender === 'women' ? '/women' : '/men'}
            className="hover:underline"
          >
            {product.gender === 'women' ? "Women's Collection" : "Men's Collection"}
          </Link>{' '}
          / <span className="text-light-on-surface">{product.name}</span>
        </nav>

        {/* Main Product Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 pb-12 sm:pb-16 border-b border-light-outline-variant">
          {/* Mobile & Tablet Swipeable Gallery (< lg) */}
          <div className="lg:hidden flex flex-col gap-3">
            <div className="relative border border-light-outline-variant bg-light-surface-container-low">
              <div
                ref={mobileGalleryRef}
                onScroll={handleMobileGalleryScroll}
                className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
              >
                {product.gallery.map((img, i) => (
                  <div
                    key={i}
                    className="relative w-full shrink-0 snap-center aspect-[3/4] bg-light-surface-container-low"
                  >
                    <Image
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      fill
                      priority={i === 0}
                      sizes="100vw"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                className="absolute top-2 right-2 w-11 h-11 flex items-center justify-center"
              >
                <span className="w-9 h-9 rounded-full bg-light-surface-container-lowest/90 flex items-center justify-center text-light-on-surface shadow-xs">
                  <Heart
                    className={`w-4 h-4 ${wished ? 'fill-light-primary text-light-primary' : 'text-light-on-surface'}`}
                    strokeWidth={1.8}
                  />
                </span>
              </button>

              {product.gallery.length > 1 && (
                <span className="absolute bottom-3 right-3 bg-light-surface-container-lowest/90 border border-light-outline-variant px-2.5 py-1 font-mono text-[11px] text-light-on-surface tabular-nums">
                  {activeImageIndex + 1} / {product.gallery.length}
                </span>
              )}
            </div>

            {product.gallery.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                {product.gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => scrollToSlide(i)}
                    aria-label={`Select angle ${i + 1}`}
                    className={`relative w-16 aspect-[3/4] shrink-0 border bg-light-surface-container-low overflow-hidden transition-colors ${
                      activeImageIndex === i
                        ? 'border-light-primary'
                        : 'border-light-outline-variant'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} thumbnail ${i + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Desktop Gallery (7 cols) */}
          <div className="hidden lg:grid lg:col-span-7 grid-cols-12 gap-4 items-start">
            <div className="col-span-2 flex flex-col gap-3">
              {product.gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImageIndex(i)}
                  aria-label={`View angle ${i + 1}`}
                  className={`relative aspect-[3/4] w-full border bg-light-surface-container-low overflow-hidden transition-colors ${
                    activeImageIndex === i
                      ? 'border-light-primary'
                      : 'border-light-outline-variant hover:border-light-primary/60'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    fill
                    sizes="100px"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>

            <div className="col-span-10 relative aspect-[3/4] bg-light-surface-container-low border border-light-outline-variant overflow-hidden">
              <Image
                src={product.gallery[activeImageIndex] ?? product.image}
                alt={product.name}
                fill
                priority
                sizes="55vw"
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Product Info & Controls (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6 px-1 sm:px-0">
            <div className="flex flex-col gap-2 border-b border-light-outline-variant pb-4 sm:pb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                  {product.category}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  SKU: {product.sku}
                </span>
              </div>

              <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 pt-1 tabular-nums">
                <span className="font-title text-title-lg text-light-on-surface">
                  {formatPKR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="font-body text-body-md text-light-on-surface-variant line-through">
                    {formatPKR(product.originalPrice)}
                  </span>
                )}
                {discountPercent && (
                  <span className="bg-light-secondary-container text-light-on-secondary-container px-2.5 py-0.5 font-label text-label-sm uppercase">
                    Save {discountPercent}%
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <div
                  className="flex items-center gap-0.5 text-light-on-surface"
                  aria-label={`${product.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-light-on-surface text-light-on-surface"
                    />
                  ))}
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {product.rating.toFixed(1)} ({product.reviewsCount} Verified Reviews)
                </span>
              </div>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {product.description}
            </p>

            {/* Color Selector */}
            <div>
              <p className="font-label text-label-md uppercase text-light-on-surface mb-2">
                Color: <span className="text-light-on-surface-variant">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-1">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className="w-11 h-11 flex items-center justify-center"
                  >
                    <span
                      className={`w-8 h-8 rounded-full border-2 transition-shadow ${
                        selectedColor === c.name
                          ? 'border-light-primary ring-2 ring-offset-2 ring-light-primary'
                          : 'border-light-outline-variant'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="font-label text-label-md uppercase text-light-on-surface">
                  Select Size
                </p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="min-h-[44px] inline-flex items-center font-body text-body-sm text-light-on-surface-variant underline hover:text-light-on-surface"
                >
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`min-h-[44px] py-2.5 border font-label text-label-md uppercase transition-colors duration-150 ${
                      selectedSize === s
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Full-Width Actions */}
            <div ref={inlineCtaRef} className="flex flex-col gap-3 pt-2">
              <div className="flex items-center justify-between border border-light-outline-variant bg-light-surface-container-lowest">
                <span className="pl-4 font-label text-label-md uppercase text-light-on-surface-variant">
                  Quantity
                </span>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-12 h-12 flex items-center justify-center hover:bg-light-surface-container transition-colors border-l border-light-outline-variant"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-body text-body-md font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-12 h-12 flex items-center justify-center hover:bg-light-surface-container transition-colors border-l border-light-outline-variant"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product.id, selectedSize, selectedColor, qty)}
                className="w-full min-h-[48px] bg-light-primary text-light-on-primary font-label text-label-lg uppercase hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
              >
                Add to Bag
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full min-h-[48px] bg-light-surface-container-lowest text-light-on-surface border border-light-primary font-label text-label-lg uppercase hover:bg-light-surface-container transition-colors duration-150 whitespace-nowrap"
              >
                Buy Now
              </button>
            </div>

            {/* Tabs: Product Details & Customer Reviews */}
            <div className="pt-4">
              <div
                role="tablist"
                aria-label="Product Information"
                className="flex items-center gap-6 sm:gap-8 border-b border-light-outline-variant"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === 'details'}
                  onClick={() => setActiveTab('details')}
                  className={`min-h-[44px] pb-2 border-b-2 font-label text-label-md uppercase transition-colors whitespace-nowrap ${
                    activeTab === 'details'
                      ? 'border-light-primary text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Product Details
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === 'reviews'}
                  onClick={() => setActiveTab('reviews')}
                  className={`min-h-[44px] pb-2 border-b-2 font-label text-label-md uppercase transition-colors whitespace-nowrap ${
                    activeTab === 'reviews'
                      ? 'border-light-primary text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Customer Reviews ({product.reviews.length || 2})
                </button>
              </div>

              {activeTab === 'details' ? (
                <div role="tabpanel" className="pt-4">
                  <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant list-disc pl-5">
                    {product.details.map((detail, idx) => (
                      <li key={idx}>{detail}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div role="tabpanel" className="pt-4 flex flex-col gap-4">
                  {(product.reviews.length > 0
                    ? product.reviews
                    : [
                        {
                          author: 'Claire D.',
                          rating: 5,
                          comment:
                            'Impeccable drape and warm without feeling heavy. Matches every neutral in my wardrobe.',
                        },
                        {
                          author: 'Marcus L.',
                          rating: 5,
                          comment: 'Remarkable tailoring details and true-to-size proportions.',
                        },
                      ]
                  ).map((rev, i) => (
                    <div
                      key={i}
                      className="border-b border-light-outline-variant last:border-b-0 pb-3"
                    >
                      <p className="font-title text-title-md text-light-on-surface">
                        {rev.author} — {rev.rating}/5
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Related Pieces (2 Columns Mobile, 4 Columns Desktop) */}
        <section className="pt-10 sm:pt-14">
          <h2 className="font-headline text-[26px] leading-[32px] sm:text-headline-lg text-light-on-surface mb-6 sm:mb-8 px-1 sm:px-0">
            Related Pieces
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {relatedPieces.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.id}`}
                className="group bg-light-surface-container-lowest border border-light-outline-variant flex flex-col hover:border-light-primary transition-colors"
              >
                <div className="relative aspect-[3/4] bg-light-surface-container-low overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <p className="font-title text-[13px] leading-[18px] sm:text-title-md text-light-on-surface line-clamp-2">
                    {item.name}
                  </p>
                  <p className="font-body text-[13px] sm:text-body-sm text-light-on-surface-variant tabular-nums mt-1">
                    {formatPKR(item.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Mobile Sticky Bottom Purchase Bar (appears once inline CTA scrolls off screen) */}
      {showStickyBar && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant px-3 py-2.5 flex items-center gap-2.5 shadow-lg">
          <div className="min-w-0 shrink-0 pr-1">
            <p className="font-label text-[10px] uppercase text-light-on-surface-variant">
              {selectedSize} · {selectedColor}
            </p>
            <p className="font-title text-[14px] font-semibold text-light-on-surface tabular-nums">
              {formatPKR(product.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => addToCart(product.id, selectedSize, selectedColor, qty)}
            className="flex-1 min-h-[44px] bg-light-primary text-light-on-primary px-3 font-label text-[11px] uppercase hover:bg-light-primary-container whitespace-nowrap"
          >
            Add to Bag
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="min-h-[44px] border border-light-primary bg-light-surface-container-lowest text-light-on-surface px-3.5 font-label text-[11px] uppercase hover:bg-light-surface-container whitespace-nowrap"
          >
            Buy Now
          </button>
        </div>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Atelier Size Guide"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-primary/50"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 max-w-lg w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3 mb-4">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Atelier Size Guide (cm)
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-body text-body-sm tabular-nums">
                <thead>
                  <tr className="border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                    <th className="py-2 pr-4">Size</th>
                    <th className="py-2 pr-4">Chest</th>
                    <th className="py-2 pr-4">Waist</th>
                    <th className="py-2">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/60">
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">XS</td>
                    <td className="py-2.5 pr-4">84–88</td>
                    <td className="py-2.5 pr-4">66–70</td>
                    <td className="py-2.5">40</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">S</td>
                    <td className="py-2.5 pr-4">89–94</td>
                    <td className="py-2.5 pr-4">71–76</td>
                    <td className="py-2.5">42</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">M</td>
                    <td className="py-2.5 pr-4">95–100</td>
                    <td className="py-2.5 pr-4">77–82</td>
                    <td className="py-2.5">44</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">L</td>
                    <td className="py-2.5 pr-4">101–106</td>
                    <td className="py-2.5 pr-4">83–88</td>
                    <td className="py-2.5">46</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">XL</td>
                    <td className="py-2.5 pr-4">107–112</td>
                    <td className="py-2.5 pr-4">89–94</td>
                    <td className="py-2.5">48</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
