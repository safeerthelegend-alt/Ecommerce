'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ProductCard } from '@/components/ProductCard';
import { QuickViewModal } from '@/components/QuickViewModal';
import {
  PRODUCTS,
  WOMEN_CATEGORIES,
  MEN_CATEGORIES,
  Product,
} from '@/lib/catalog';

interface CollectionClientProps {
  gender: 'women' | 'men';
}

export function CollectionClient({ gender }: CollectionClientProps) {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const categories = gender === 'women' ? WOMEN_CATEGORIES : MEN_CATEGORIES;
  const validParamCat = categories.includes(initialCat) ? initialCat : 'All';

  const [prevParamCat, setPrevParamCat] = useState<string>(validParamCat);
  const [selectedCat, setSelectedCat] = useState<string>(validParamCat);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  if (validParamCat !== prevParamCat) {
    setPrevParamCat(validParamCat);
    setSelectedCat(validParamCat);
  }

  const title = gender === 'women' ? "Women's Collection" : "Men's Collection";
  const description =
    gender === 'women'
      ? 'Fluid silk dresses, double-breasted tailoring, pleated midi skirts, and artisanal occasion silhouettes.'
      : 'Architectural outerwear, organic cotton shirting, tailored trousers, and modern traditional wear crafted for everyday poise.';

  const baseProducts = PRODUCTS.filter((p) => p.gender === gender);
  const filtered = baseProducts
    .filter(
      (p) =>
        (selectedCat === 'All' || p.category === selectedCat) &&
        (p.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    )
    .sort((a, b) => {
      if (sortMode === 'price-asc') return a.price - b.price;
      if (sortMode === 'price-desc') return b.price - a.price;
      if (sortMode === 'rating') return b.rating - a.rating;
      return 0;
    });

  return (
    <div className="min-h-screen flex flex-col bg-light-surface overflow-x-clip">
      <SiteHeader onSearchAction={() => searchInputRef.current?.focus()} />

      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 w-full">
        {/* Collection Header */}
        <section className="border-b border-light-outline-variant pb-6 sm:pb-8 mb-6 sm:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-5 px-1 sm:px-0">
          <div>
            <p className="font-label text-label-sm uppercase text-light-on-surface-variant mb-2">
              <Link href="/" className="hover:underline">
                Home
              </Link>{' '}
              / {title}
            </p>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              {title}
            </h1>
            <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant mt-2 max-w-xl">
              {description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-56">
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by piece..."
                aria-label={`Search ${title}`}
                className="w-full min-h-[44px] bg-light-surface-container-lowest border border-light-outline-variant pl-9 pr-3 py-2 text-base sm:text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant rounded-none focus:border-light-primary focus:outline-none"
              />
            </div>

            <select
              value={sortMode}
              onChange={(e) =>
                setSortMode(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating')
              }
              aria-label="Sort products"
              className="w-full sm:w-auto min-h-[44px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-base sm:text-body-sm text-light-on-surface rounded-none focus:border-light-primary focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </section>

        {/* Horizontal Scrollable Category Filter Strip on Mobile */}
        <section aria-label={`${title} Categories`} className="mb-6 sm:mb-8">
          <div className="flex overflow-x-auto no-scrollbar gap-2 -mx-3 px-3 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap items-center">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`min-h-[44px] px-4 py-2 border font-label text-label-sm uppercase transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  selectedCat === cat
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-3 sm:mt-4 tabular-nums px-1 sm:px-0">
            Showing {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'} in {selectedCat}
          </p>
        </section>

        {/* Product Grid: 2 Columns Mobile, 3 Columns Tablet, 4 Columns Desktop */}
        {filtered.length === 0 ? (
          <section className="py-14 sm:py-16 px-4 text-center border border-light-outline-variant bg-light-surface-container-lowest">
            <p className="font-headline text-headline-md text-light-on-surface">No pieces found</p>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Try clearing your search or selecting All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCat('All');
                setSearchQuery('');
              }}
              className="mt-4 min-h-[44px] bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-md uppercase hover:bg-light-primary-container transition-colors"
            >
              Reset Filters
            </button>
          </section>
        ) : (
          <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 items-stretch">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
                showBadge={false}
              />
            ))}
          </section>
        )}
      </main>

      <div className="mt-10 sm:mt-12">
        <SiteFooter />
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
