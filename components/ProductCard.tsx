'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Star } from 'lucide-react';
import { Product, formatPKR } from '@/lib/catalog';
import { useStore } from '@/components/StoreProvider';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  showBadge?: boolean;
}

export function ProductCard({ product, onQuickView, showBadge = true }: ProductCardProps) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const wished = wishlist.includes(product.id);

  return (
    <article className="group bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between h-full transition-colors duration-150 hover:border-light-primary">
      <div>
        <div className="relative aspect-[3/4] bg-light-surface-container-low overflow-hidden">
          <Link href={`/product/${product.id}`} className="block relative w-full h-full">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
          </Link>

          {showBadge && product.badge && (
            <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-light-primary text-light-on-primary px-2 py-0.5 sm:px-2.5 sm:py-1 font-label text-[10px] sm:text-label-sm uppercase">
              {product.badge}
            </span>
          )}

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="absolute top-1 right-1 sm:top-2 sm:right-2 w-11 h-11 flex items-center justify-center"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-surface-container-lowest/90 flex items-center justify-center text-light-on-surface shadow-xs transition-colors hover:bg-light-surface-container-lowest">
              <Heart
                className={`w-4 h-4 ${wished ? 'fill-light-primary text-light-primary' : 'text-light-on-surface'}`}
                strokeWidth={1.8}
              />
            </span>
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="hidden md:block absolute bottom-3 left-3 right-3 bg-light-surface-container-lowest/95 text-light-on-surface py-2 font-label text-label-sm uppercase opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 border border-light-outline-variant whitespace-nowrap"
            >
              Quick View
            </button>
          )}
        </div>

        <div className="p-2.5 sm:p-4 flex flex-col gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant truncate">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-0.5 font-body text-[11px] sm:text-body-sm text-light-on-surface tabular-nums shrink-0">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-light-on-surface text-light-on-surface" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link
            href={`/product/${product.id}`}
            className="font-title text-[13px] leading-[18px] sm:text-title-md text-light-on-surface hover:underline line-clamp-2 min-h-[36px] sm:min-h-[48px]"
          >
            {product.name}
          </Link>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
            <span className="font-body text-[13px] sm:text-body-md font-semibold text-light-on-surface">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="font-body text-[11px] sm:text-body-sm text-light-on-surface-variant line-through">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-0.5 sm:pt-1">
            <div className="flex items-center gap-1.5">
              {product.colors.map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-light-outline-variant"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <span className="hidden sm:inline font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
              {product.sizes.join(' · ')}
            </span>
          </div>
        </div>
      </div>

      <div className="p-2.5 sm:p-4 pt-0">
        <button
          type="button"
          onClick={() => addToCart(product.id)}
          className="w-full min-h-[44px] bg-light-primary text-light-on-primary py-2 px-2 font-label text-[11px] sm:text-label-md uppercase hover:bg-light-primary-container active:scale-[0.99] transition-all duration-150 whitespace-nowrap"
        >
          Add to Bag
        </button>
      </div>
    </article>
  );
}
