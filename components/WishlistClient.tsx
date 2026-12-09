'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ProductCard } from '@/components/ProductCard';
import { QuickViewModal } from '@/components/QuickViewModal';
import { useStore } from '@/components/StoreProvider';
import { PRODUCTS, Product } from '@/lib/catalog';

export function WishlistClient() {
  const { wishlist } = useStore();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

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
              / Wishlist
            </p>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              Saved Pieces
            </h1>
          </div>
          <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant tabular-nums">
            {savedProducts.length} {savedProducts.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        {savedProducts.length === 0 ? (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant p-8 sm:p-12 text-center flex flex-col items-center gap-4">
            <Heart className="w-10 h-10 text-light-on-surface-variant" strokeWidth={1.4} />
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Your wishlist is empty
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-sm">
              Tap the heart icon on any piece in our collections to curate your personal edit.
            </p>
            <div className="flex flex-col sm:flex-row w-full sm:w-auto justify-center gap-3 pt-2">
              <Link
                href="/women"
                className="min-h-[46px] inline-flex items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-md uppercase hover:bg-light-primary-container transition-colors"
              >
                Explore Women
              </Link>
              <Link
                href="/men"
                className="min-h-[46px] inline-flex items-center justify-center border border-light-outline-variant px-6 py-3 font-label text-label-md uppercase text-light-on-surface hover:bg-light-surface-container transition-colors"
              >
                Explore Men
              </Link>
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 items-stretch">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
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
