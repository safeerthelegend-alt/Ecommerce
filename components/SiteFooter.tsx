'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/components/StoreProvider';
import {
  getWhatsAppBusinessNumber,
  STORE_CONTACT_EMAIL,
  STORE_WHATSAPP_DISPLAY,
} from '@/lib/whatsapp';

export function SiteFooter() {
  const { showToast } = useStore();

  return (
    <footer
      id="footer-support"
      className="bg-light-primary text-light-on-primary pt-12 sm:pt-16 pb-10 border-t border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-light-primary-container">
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-3 sm:gap-4">
            <span className="font-headline text-headline-md tracking-widest uppercase">SÉVRE</span>
            <p className="font-body text-body-sm text-light-inverse-primary max-w-xs">
              Contemporary menswear and womenswear house dedicated to architectural tailoring and enduring natural fabrics.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => showToast('Follow @sevreatelier on Instagram')}
                aria-label="Instagram"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-start text-light-inverse-primary hover:text-light-on-primary font-label text-label-sm uppercase transition-colors"
              >
                IG
              </button>
              <button
                type="button"
                onClick={() => showToast('SÉVRE Lookbook Archive on Pinterest')}
                aria-label="Pinterest"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-start text-light-inverse-primary hover:text-light-on-primary font-label text-label-sm uppercase transition-colors"
              >
                PIN
              </button>
              <button
                type="button"
                onClick={() => showToast('Atelier Films @sevreatelier')}
                aria-label="TikTok"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-start text-light-inverse-primary hover:text-light-on-primary font-label text-label-sm uppercase transition-colors"
              >
                TT
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="font-label text-label-md uppercase text-light-on-primary pb-1">Navigation</h3>
            <ul className="flex flex-col font-body text-body-sm text-light-inverse-primary">
              <li>
                <Link href="/" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/men" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Men&apos;s Collection
                </Link>
              </li>
              <li>
                <Link href="/women" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Women&apos;s Collection
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/account" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Account
                </Link>
              </li>
              <li>
                <Link href="/bag" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="font-label text-label-md uppercase text-light-on-primary pb-1">Categories</h3>
            <ul className="flex flex-col font-body text-body-sm text-light-inverse-primary">
              <li>
                <Link href="/men?category=Jackets" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Men — Tailoring
                </Link>
              </li>
              <li>
                <Link href="/men?category=Traditional+Wear" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Men — Traditional
                </Link>
              </li>
              <li>
                <Link href="/women?category=Dresses" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Women — Dresses
                </Link>
              </li>
              <li>
                <Link href="/women?category=Skirts" className="min-h-[38px] inline-flex items-center hover:text-light-on-primary transition-colors">
                  Women — Skirts
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1 flex flex-col gap-2.5">
            <h3 className="font-label text-label-md uppercase text-light-on-primary pb-1">Client Concierge</h3>
            <a
              href={`mailto:${STORE_CONTACT_EMAIL}`}
              className="font-body text-body-sm text-light-inverse-primary hover:text-light-on-primary transition-colors break-all"
            >
              {STORE_CONTACT_EMAIL}
            </a>
            <a
              href={`https://wa.me/${getWhatsAppBusinessNumber()}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-body-sm text-light-inverse-primary hover:text-light-on-primary transition-colors"
            >
              WhatsApp: {STORE_WHATSAPP_DISPLAY}
            </a>
            <p className="font-body text-body-sm text-light-inverse-primary">Complimentary 30-day returns</p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-body text-body-sm text-light-inverse-primary">
          <p>© 2026 SÉVRE Atelier. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => showToast('Privacy Policy: Zero third-party tracking; encrypted checkout.')}
              className="min-h-[40px] hover:text-light-on-primary transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => showToast('Terms: Complimentary 30-day returns on unworn garments.')}
              className="min-h-[40px] hover:text-light-on-primary transition-colors"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
