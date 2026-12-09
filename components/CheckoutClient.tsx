'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Lock,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { formatPKR } from '@/lib/catalog';
import {
  buildWhatsAppUrl,
  formatWhatsAppOrderMessage,
  generateOrderId,
  getWhatsAppBusinessNumber,
  isValidWhatsAppNumber,
} from '@/lib/whatsapp';

export function CheckoutClient() {
  const { cart, promoCode, user, clearCart, getItemImage, showToast } = useStore();

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postal, setPostal] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'applepay' | 'cod'>('card');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    orderDate: string;
    name: string;
    email: string;
    phone: string;
    total: number;
    payment: string;
    whatsappUrl: string;
    whatsappMessage: string;
  } | null>(null);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discountRate = promoCode === 'ATELIER30' ? 0.3 : promoCode === 'WELCOME10' ? 0.1 : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const discountedSubtotal = subtotal - discountAmount;
  const shipping = discountedSubtotal > 0 && discountedSubtotal < 25000 ? 1500 : 0;
  const tax = 0;
  const total = discountedSubtotal + shipping + tax;
  const itemCount = cart.reduce((acc, item) => acc + item.qty, 0);

  const handleCopyMessage = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.whatsappMessage);
      setCopied(true);
      showToast('Order message copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed — please use the WhatsApp button above');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: Record<string, string> = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    const trimmedCity = city.trim();
    const trimmedPostal = postal.trim();

    if (!trimmedName) errors.fullName = 'Enter your full name.';
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!trimmedPhone || trimmedPhone.replace(/[^\d]/g, '').length < 7) {
      errors.phone = 'Enter a valid WhatsApp or contact number.';
    }
    if (!trimmedAddress) errors.address = 'Enter your street shipping address.';
    if (!trimmedCity) errors.city = 'Enter your city.';
    if (!trimmedPostal) errors.postal = 'Enter your postal code.';

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setFormError('Please review the highlighted shipping fields below.');
      return;
    }

    if (cart.length === 0) {
      setFormError('Your shopping bag is empty. Please add a garment before placing an order.');
      return;
    }

    const whatsappBusinessNumber = getWhatsAppBusinessNumber();
    if (!isValidWhatsAppNumber(whatsappBusinessNumber)) {
      setFormError(
        'Store WhatsApp number is not configured properly. Please contact the store owner.'
      );
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const orderNumber = generateOrderId();
      const orderDate = new Date().toLocaleString('en-PK', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
      const paymentLabel =
        paymentMethod === 'card'
          ? 'Credit or Debit Card'
          : paymentMethod === 'applepay'
          ? 'Apple Pay'
          : 'Cash on Delivery';

      const siteOrigin = typeof window !== 'undefined' ? window.location.origin : '';
      const whatsappMessage = formatWhatsAppOrderMessage({
        orderId: orderNumber,
        orderDate,
        customer: {
          name: trimmedName,
          phone: trimmedPhone,
          email: trimmedEmail,
        },
        delivery: {
          address: trimmedAddress,
          city: trimmedCity,
          postalCode: trimmedPostal,
        },
        items: cart,
        summary: {
          subtotal,
          discountAmount,
          promoCode,
          shipping,
          tax,
          total,
        },
        paymentMethod: paymentLabel,
        notes: notes.trim(),
        siteOrigin,
      });

      const whatsappUrl = buildWhatsAppUrl(whatsappBusinessNumber, whatsappMessage);
      const snapshotTotal = total;

      // Launch WhatsApp via safe external anchor element (supports mobile app & WhatsApp Web)
      const anchor = document.createElement('a');
      anchor.href = whatsappUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      clearCart();
      setConfirmedOrder({
        orderNumber,
        orderDate,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        total: snapshotTotal,
        payment: paymentLabel,
        whatsappUrl,
        whatsappMessage,
      });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to prepare WhatsApp order. Please verify your details and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface overflow-x-clip">
      {/* Focused Task Flow Header */}
      <header className="bg-light-surface border-b border-light-outline-variant sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-2">
          <Link
            href="/bag"
            className="min-h-[44px] inline-flex items-center gap-1.5 font-label text-label-sm sm:text-label-md uppercase text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Back to Bag</span>
            <span className="sm:hidden">Bag</span>
          </Link>
          <Link
            href="/"
            className="font-headline text-[20px] sm:text-headline-md tracking-widest uppercase text-light-on-surface whitespace-nowrap"
          >
            SÉVRE
          </Link>
          <span className="font-label text-[10px] sm:text-label-sm uppercase text-light-on-surface-variant inline-flex items-center gap-1 whitespace-nowrap">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Secure Checkout</span>
            <span className="sm:hidden">Secure</span>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 w-full">
        <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface mb-5 sm:mb-8 px-1 sm:px-0">
          Checkout
        </h1>

        {confirmedOrder ? (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-10 text-center max-w-xl mx-auto my-6 sm:my-8 flex flex-col items-center gap-4">
            <CheckCircle2 className="w-10 h-10 text-light-on-surface" strokeWidth={1.5} />
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Order Prepared for WhatsApp
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Thank you, {confirmedOrder.name}. Order #{confirmedOrder.orderNumber} (
              {formatPKR(confirmedOrder.total)} via {confirmedOrder.payment}) is ready to send via
              WhatsApp. If WhatsApp did not open automatically, click below to send your order
              details to our atelier.
            </p>

            <div className="w-full flex flex-col sm:flex-row gap-3 mt-1">
              <a
                href={confirmedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-md uppercase hover:bg-light-primary-container transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Send Order on WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 border border-light-outline-variant text-light-on-surface px-5 py-3 font-label text-label-md uppercase hover:border-light-primary transition-colors"
              >
                {copied ? <Check className="w-4 h-4 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
                <span>{copied ? 'Copied' : 'Copy Message'}</span>
              </button>
            </div>

            <details className="w-full text-left border border-light-outline-variant bg-light-surface p-3.5 mt-1">
              <summary className="cursor-pointer font-label text-label-sm uppercase text-light-on-surface-variant select-none">
                View Formatted WhatsApp Order Summary
              </summary>
              <pre className="mt-3 whitespace-pre-wrap font-mono text-[12px] leading-relaxed text-light-on-surface overflow-x-auto">
                {confirmedOrder.whatsappMessage}
              </pre>
            </details>

            <Link
              href="/"
              className="mt-2 font-label text-label-md uppercase text-light-on-surface-variant underline underline-offset-4 hover:text-light-on-surface"
            >
              Return to Storefront
            </Link>
          </section>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
            {/* Mobile Collapsible Order Summary Banner (< lg) */}
            <div className="lg:hidden bg-light-surface-container-lowest border border-light-outline-variant">
              <button
                type="button"
                onClick={() => setMobileSummaryOpen((prev) => !prev)}
                aria-expanded={mobileSummaryOpen}
                className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3"
              >
                <span className="inline-flex items-center gap-2 font-label text-label-md uppercase text-light-on-surface">
                  <span>{mobileSummaryOpen ? 'Hide' : 'Show'} Order Summary ({itemCount})</span>
                  {mobileSummaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {formatPKR(total)}
                </span>
              </button>

              {mobileSummaryOpen && (
                <div className="px-4 pb-4 pt-2 border-t border-light-outline-variant flex flex-col gap-3">
                  {cart.map((item) => (
                    <div
                      key={`${item.id}-${item.size}-${item.color}`}
                      className="flex items-center justify-between gap-3 border-b border-light-outline-variant/60 pb-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-16 bg-light-surface-container-low shrink-0 overflow-hidden">
                          <Image
                            src={getItemImage(item.id)}
                            alt={item.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-title text-body-md text-light-on-surface truncate">
                            {item.name}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            Qty {item.qty} · {item.size} · {item.color}
                          </p>
                        </div>
                      </div>
                      <span className="font-body text-body-sm tabular-nums shrink-0">
                        {formatPKR(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-body-sm text-light-secondary tabular-nums">
                      <span>Discount ({promoCode})</span>
                      <span>-{formatPKR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-body-sm text-light-on-surface-variant tabular-nums">
                    <span>Express Shipping</span>
                    <span>{shipping === 0 ? 'Complimentary' : formatPKR(shipping)}</span>
                  </div>
                  <div className="flex justify-between text-body-sm text-light-on-surface-variant tabular-nums">
                    <span>Tax</span>
                    <span>{tax > 0 ? formatPKR(tax) : 'PKR 0 (Included)'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Shipping & Payment Form (Single Column on Mobile, 7 cols on Desktop) */}
            <div className="lg:col-span-7 flex flex-col gap-6 sm:gap-8">
              {/* Contact & Shipping */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-6 flex flex-col gap-5">
                <h2 className="font-headline text-headline-md text-light-on-surface border-b border-light-outline-variant pb-3">
                  Shipping Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-md uppercase text-light-on-surface">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
                      }}
                      placeholder="Claire Laurent"
                      className={`min-h-[48px] bg-light-surface-container-lowest border px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:outline-none ${
                        fieldErrors.fullName
                          ? 'border-light-error'
                          : 'border-light-outline-variant focus:border-light-primary'
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <span className="font-body text-body-sm text-light-error">
                        {fieldErrors.fullName}
                      </span>
                    )}
                  </label>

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
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                      }}
                      placeholder="claire@sevre.studio"
                      className={`min-h-[48px] bg-light-surface-container-lowest border px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:outline-none ${
                        fieldErrors.email
                          ? 'border-light-error'
                          : 'border-light-outline-variant focus:border-light-primary'
                      }`}
                    />
                    {fieldErrors.email && (
                      <span className="font-body text-body-sm text-light-error">
                        {fieldErrors.email}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md uppercase text-light-on-surface">
                      WhatsApp / Phone Number *
                    </span>
                    <input
                      type="tel"
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                      }}
                      placeholder="+92 300 5550148"
                      className={`min-h-[48px] bg-light-surface-container-lowest border px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:outline-none ${
                        fieldErrors.phone
                          ? 'border-light-error'
                          : 'border-light-outline-variant focus:border-light-primary'
                      }`}
                    />
                    {fieldErrors.phone && (
                      <span className="font-body text-body-sm text-light-error">
                        {fieldErrors.phone}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-md uppercase text-light-on-surface">
                      Shipping Address *
                    </span>
                    <input
                      type="text"
                      required
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (fieldErrors.address) setFieldErrors((p) => ({ ...p, address: '' }));
                      }}
                      placeholder="48 Mercer Street, Apt 4B"
                      className={`min-h-[48px] bg-light-surface-container-lowest border px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:outline-none ${
                        fieldErrors.address
                          ? 'border-light-error'
                          : 'border-light-outline-variant focus:border-light-primary'
                      }`}
                    />
                    {fieldErrors.address && (
                      <span className="font-body text-body-sm text-light-error">
                        {fieldErrors.address}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md uppercase text-light-on-surface">
                      City *
                    </span>
                    <input
                      type="text"
                      required
                      autoComplete="address-level2"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        if (fieldErrors.city) setFieldErrors((p) => ({ ...p, city: '' }));
                      }}
                      placeholder="Lahore"
                      className={`min-h-[48px] bg-light-surface-container-lowest border px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:outline-none ${
                        fieldErrors.city
                          ? 'border-light-error'
                          : 'border-light-outline-variant focus:border-light-primary'
                      }`}
                    />
                    {fieldErrors.city && (
                      <span className="font-body text-body-sm text-light-error">
                        {fieldErrors.city}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md uppercase text-light-on-surface">
                      Postal Code *
                    </span>
                    <input
                      type="text"
                      required
                      autoComplete="postal-code"
                      inputMode="numeric"
                      value={postal}
                      onChange={(e) => {
                        setPostal(e.target.value);
                        if (fieldErrors.postal) setFieldErrors((p) => ({ ...p, postal: '' }));
                      }}
                      placeholder="54000"
                      className={`min-h-[48px] bg-light-surface-container-lowest border px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:outline-none ${
                        fieldErrors.postal
                          ? 'border-light-error'
                          : 'border-light-outline-variant focus:border-light-primary'
                      }`}
                    />
                    {fieldErrors.postal && (
                      <span className="font-body text-body-sm text-light-error">
                        {fieldErrors.postal}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="font-label text-label-md uppercase text-light-on-surface">
                      Additional Order Notes (Optional)
                    </span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Delivery timing preferences, sizing instructions, or gift note..."
                      className="min-h-[88px] bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-base md:text-body-md text-light-on-surface rounded-none focus:outline-none focus:border-light-primary resize-y"
                    />
                  </label>
                </div>
              </section>

              {/* Payment Method */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-6 flex flex-col gap-3.5">
                <h2 className="font-headline text-headline-md text-light-on-surface border-b border-light-outline-variant pb-3">
                  Payment Method
                </h2>

                <label
                  className={`min-h-[56px] flex items-center justify-between border p-4 cursor-pointer transition-colors ${
                    paymentMethod === 'card'
                      ? 'border-light-primary bg-light-surface-container-low/50'
                      : 'border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="w-5 h-5 accent-light-primary"
                    />
                    <span className="font-title text-title-md text-light-on-surface">
                      Credit or Debit Card
                    </span>
                  </span>
                  <span className="font-mono text-[11px] sm:text-mono-sm text-light-on-surface-variant">
                    VISA / MC
                  </span>
                </label>

                <label
                  className={`min-h-[56px] flex items-center justify-between border p-4 cursor-pointer transition-colors ${
                    paymentMethod === 'applepay'
                      ? 'border-light-primary bg-light-surface-container-low/50'
                      : 'border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="applepay"
                      checked={paymentMethod === 'applepay'}
                      onChange={() => setPaymentMethod('applepay')}
                      className="w-5 h-5 accent-light-primary"
                    />
                    <span className="font-title text-title-md text-light-on-surface">
                      Apple Pay
                    </span>
                  </span>
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Express
                  </span>
                </label>

                <label
                  className={`min-h-[56px] flex items-center justify-between border p-4 cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-light-primary bg-light-surface-container-low/50'
                      : 'border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="w-5 h-5 accent-light-primary"
                    />
                    <span className="font-title text-title-md text-light-on-surface">
                      Cash on Delivery
                    </span>
                  </span>
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Pay at Door
                  </span>
                </label>
              </section>
            </div>

            {/* Order Summary (5 cols) */}
            <aside className="lg:col-span-5">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
                <h2 className="font-headline text-headline-md text-light-on-surface border-b border-light-outline-variant pb-3">
                  Order Summary
                </h2>

                <div className="hidden lg:flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
                  {cart.length === 0 ? (
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Your shopping bag is currently empty.{' '}
                      <Link href="/women" className="underline text-light-on-surface">
                        Browse collection
                      </Link>
                    </p>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={`${item.id}-${item.size}-${item.color}`}
                        className="flex items-center justify-between gap-3 border-b border-light-outline-variant pb-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-12 h-16 bg-light-surface-container-low shrink-0 overflow-hidden">
                            <Image
                              src={getItemImage(item.id)}
                              alt={item.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-title text-title-md text-light-on-surface truncate">
                              {item.name}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                              Qty {item.qty} · {item.size} · {item.color}
                            </p>
                          </div>
                        </div>
                        <span className="font-body text-body-md tabular-nums shrink-0">
                          {formatPKR(item.price * item.qty)}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex flex-col gap-2.5 lg:border-t lg:border-light-outline-variant lg:pt-4 font-body text-body-md tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">Subtotal</span>
                    <span>{formatPKR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-light-secondary">
                      <span>Privilege ({promoCode})</span>
                      <span>-{formatPKR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">Express Shipping</span>
                    <span>
                      {subtotal === 0
                        ? 'PKR 0'
                        : shipping === 0
                        ? 'Complimentary'
                        : formatPKR(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">Tax</span>
                    <span>{tax > 0 ? formatPKR(tax) : 'PKR 0 (Included)'}</span>
                  </div>
                  <div className="flex justify-between border-t border-light-outline-variant pt-3 font-semibold">
                    <span>Total</span>
                    <span className="font-title text-title-lg">{formatPKR(total)}</span>
                  </div>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="font-body text-body-sm text-light-error bg-light-error-container p-3"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary py-4 font-label text-label-lg uppercase hover:bg-light-primary-container transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{isSubmitting ? 'Preparing Order...' : 'Place Order'}</span>
                </button>
                <p className="font-body text-body-sm text-light-on-surface-variant text-center">
                  Opens WhatsApp with your complete, itemized order summary ready to send.
                </p>
              </div>
            </aside>
          </form>
        )}
      </main>

      <footer className="bg-light-primary text-light-on-primary py-8 border-t border-light-outline-variant mt-10 sm:mt-12">
        <div className="max-w-6xl mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 font-body text-body-sm text-light-inverse-primary text-center sm:text-left">
          <span>SÉVRE Atelier — Encrypted Checkout</span>
          <span>© 2026 SÉVRE. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
