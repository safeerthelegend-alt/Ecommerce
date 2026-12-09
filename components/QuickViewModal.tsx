'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X } from 'lucide-react';
import { Product, formatPKR } from '@/lib/catalog';
import { useStore } from '@/components/StoreProvider';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

function QuickViewContent({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[1] || product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0].name);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-light-primary/50"
      onClick={onClose}
    >
      <div
        className="bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant max-w-2xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-light-surface-container-low aspect-[3/4]">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 340px"
            className="object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                  {product.category}
                </p>
                <h3 className="font-headline text-headline-md text-light-on-surface mt-1">
                  {product.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick view"
                className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center hover:bg-light-surface-container transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 tabular-nums">
              <span className="font-title text-title-lg text-light-on-surface">
                {formatPKR(product.price)}
              </span>
              {product.originalPrice && (
                <span className="font-body text-body-md text-light-on-surface-variant line-through">
                  {formatPKR(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="font-body text-body-sm text-light-on-surface-variant">
              {product.description}
            </p>

            <div>
              <p className="font-label text-label-sm uppercase text-light-on-surface mb-1.5">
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
                      className={`w-7 h-7 rounded-full border-2 ${
                        selectedColor === c.name
                          ? 'border-light-primary ring-1 ring-offset-2 ring-light-primary'
                          : 'border-light-outline-variant'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-label text-label-sm uppercase text-light-on-surface mb-2">
                Select Size
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`min-h-[44px] min-w-[44px] px-3.5 py-1.5 border font-label text-label-sm transition-colors ${
                      selectedSize === s
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => {
                addToCart(product.id, selectedSize, selectedColor);
                onClose();
              }}
              className="w-full min-h-[48px] bg-light-primary text-light-on-primary py-3 font-label text-label-lg uppercase hover:bg-light-primary-container transition-colors"
            >
              Add to Bag
            </button>
            <Link
              href={`/product/${product.id}`}
              onClick={onClose}
              className="w-full min-h-[44px] inline-flex items-center justify-center text-center border border-light-outline-variant py-2.5 font-label text-label-md uppercase text-light-on-surface hover:bg-light-surface-container transition-colors"
            >
              View Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  if (!product) return null;
  return <QuickViewContent key={product.id} product={product} onClose={onClose} />;
}
