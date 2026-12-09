'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import type { StaticImageData } from 'next/image';
import { getProductById, PRODUCTS } from '@/lib/catalog';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  size: string;
  color: string;
  qty: number;
}

export interface UserProfile {
  name: string;
  email: string;
}

interface StoreSnapshot {
  cart: CartItem[];
  wishlist: string[];
  promoCode: string | null;
  user: UserProfile | null;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  promoCode: string | null;
  user: UserProfile | null;
  toastMessage: string | null;
  cartCount: number;
  wishlistCount: number;
  addToCart: (productId: string, size?: string, color?: string, qty?: number) => void;
  updateQty: (idx: number, delta: number) => void;
  removeItem: (idx: number) => void;
  restoreSampleBag: () => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;
  signInUser: (profile: UserProfile) => void;
  signOutUser: () => void;
  showToast: (msg: string) => void;
  getItemImage: (id: string) => StaticImageData;
}

const DEFAULT_CART: CartItem[] = [
  {
    id: 'w-coat-01',
    name: 'Double-Faced Wool Overcoat',
    price: 95000,
    size: 'M',
    color: 'Camel',
    qty: 1,
  },
  {
    id: 'm-sht-01',
    name: 'Organic Cotton Poplin Overshirt',
    price: 37800,
    size: 'L',
    color: 'Ivory',
    qty: 1,
  },
];

const SERVER_SNAPSHOT: StoreSnapshot = {
  cart: DEFAULT_CART,
  wishlist: [],
  promoCode: null,
  user: null,
};

const CART_STORAGE_KEY = 'sevre_cart_pkr_v1';
const WISHLIST_STORAGE_KEY = 'sevre_wishlist_v1';
const PROMO_STORAGE_KEY = 'sevre_promo_v1';
const USER_STORAGE_KEY = 'sevre_user_v1';

const listeners = new Set<() => void>();
let cachedSnapshot: StoreSnapshot | null = null;

function readSnapshotFromStorage(): StoreSnapshot {
  if (typeof window === 'undefined') return SERVER_SNAPSHOT;
  if (cachedSnapshot) return cachedSnapshot;

  let cart: CartItem[] = DEFAULT_CART;
  let wishlist: string[] = [];
  let promoCode: string | null = null;
  let user: UserProfile | null = null;

  try {
    const rawCart = localStorage.getItem(CART_STORAGE_KEY);
    if (rawCart) {
      const parsed = JSON.parse(rawCart);
      if (Array.isArray(parsed)) cart = parsed;
    }
    const rawWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (rawWish) {
      const parsedWish = JSON.parse(rawWish);
      if (Array.isArray(parsedWish)) wishlist = parsedWish;
    }
    const rawPromo = localStorage.getItem(PROMO_STORAGE_KEY);
    if (rawPromo) promoCode = rawPromo;

    const rawUser = localStorage.getItem(USER_STORAGE_KEY);
    if (rawUser) {
      const parsedUser = JSON.parse(rawUser);
      if (parsedUser && typeof parsedUser.email === 'string') user = parsedUser;
    }
  } catch {
    // Ignore storage access errors
  }

  cachedSnapshot = { cart, wishlist, promoCode, user };
  return cachedSnapshot;
}

function updateSnapshot(updater: (prev: StoreSnapshot) => StoreSnapshot) {
  const next = updater(readSnapshotFromStorage());
  cachedSnapshot = next;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next.cart));
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next.wishlist));
    if (next.promoCode) localStorage.setItem(PROMO_STORAGE_KEY, next.promoCode);
    else localStorage.removeItem(PROMO_STORAGE_KEY);
    if (next.user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next.user));
    else localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage write errors
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, readSnapshotFromStorage, () => SERVER_SNAPSHOT);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = useCallback(
    (productId: string, size?: string, color?: string, qty = 1) => {
      const product = getProductById(productId);
      if (!product) return;
      const chosenSize = size || product.sizes[1] || product.sizes[0];
      const chosenColor = color || product.colors[0].name;

      updateSnapshot((prev) => {
        const existingIndex = prev.cart.findIndex(
          (item) =>
            item.id === product.id && item.size === chosenSize && item.color === chosenColor
        );
        const nextCart = [...prev.cart];
        if (existingIndex >= 0) {
          nextCart[existingIndex] = {
            ...nextCart[existingIndex],
            qty: nextCart[existingIndex].qty + qty,
          };
        } else {
          nextCart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            size: chosenSize,
            color: chosenColor,
            qty,
          });
        }
        return { ...prev, cart: nextCart };
      });
      showToast(`Added ${qty > 1 ? `${qty} × ` : ''}${product.name} (${chosenSize}) to Bag`);
    },
    [showToast]
  );

  const updateQty = useCallback((idx: number, delta: number) => {
    updateSnapshot((prev) => {
      const nextCart = [...prev.cart];
      const target = nextCart[idx];
      if (!target) return prev;
      const newQty = target.qty + delta;
      if (newQty <= 0) {
        nextCart.splice(idx, 1);
      } else {
        nextCart[idx] = { ...target, qty: newQty };
      }
      return { ...prev, cart: nextCart };
    });
  }, []);

  const removeItem = useCallback((idx: number) => {
    updateSnapshot((prev) => ({
      ...prev,
      cart: prev.cart.filter((_, i) => i !== idx),
    }));
  }, []);

  const restoreSampleBag = useCallback(() => {
    updateSnapshot((prev) => ({ ...prev, cart: DEFAULT_CART }));
    showToast('Restored curated sample bag');
  }, [showToast]);

  const clearCart = useCallback(() => {
    updateSnapshot((prev) => ({ ...prev, cart: [], promoCode: null }));
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const isSaved = readSnapshotFromStorage().wishlist.includes(productId);
      updateSnapshot((prev) => ({
        ...prev,
        wishlist: prev.wishlist.includes(productId)
          ? prev.wishlist.filter((id) => id !== productId)
          : [...prev.wishlist, productId],
      }));
      showToast(isSaved ? 'Removed from Wishlist' : 'Saved to Wishlist');
    },
    [showToast]
  );

  const applyPromoCode = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'ATELIER30') {
      updateSnapshot((prev) => ({ ...prev, promoCode: 'ATELIER30' }));
      return { ok: true, message: '30% Atelier Archive privilege applied.' };
    }
    if (normalized === 'WELCOME10') {
      updateSnapshot((prev) => ({ ...prev, promoCode: 'WELCOME10' }));
      return { ok: true, message: '10% Private List welcome privilege applied.' };
    }
    return { ok: false, message: 'Invalid code. Try ATELIER30 or WELCOME10.' };
  }, []);

  const clearPromoCode = useCallback(() => {
    updateSnapshot((prev) => ({ ...prev, promoCode: null }));
  }, []);

  const signInUser = useCallback(
    (profile: UserProfile) => {
      updateSnapshot((prev) => ({ ...prev, user: profile }));
      showToast(`Signed in as ${profile.name}`);
    },
    [showToast]
  );

  const signOutUser = useCallback(() => {
    updateSnapshot((prev) => ({ ...prev, user: null }));
    showToast('Signed out');
  }, [showToast]);

  const getItemImage = useCallback((id: string): StaticImageData => {
    return getProductById(id)?.image ?? PRODUCTS[0].image;
  }, []);

  const cartCount = snapshot.cart.reduce((acc, item) => acc + item.qty, 0);
  const wishlistCount = snapshot.wishlist.length;

  return (
    <StoreContext.Provider
      value={{
        cart: snapshot.cart,
        wishlist: snapshot.wishlist,
        promoCode: snapshot.promoCode,
        user: snapshot.user,
        toastMessage,
        cartCount,
        wishlistCount,
        addToCart,
        updateQty,
        removeItem,
        restoreSampleBag,
        clearCart,
        toggleWishlist,
        applyPromoCode,
        clearPromoCode,
        signInUser,
        signOutUser,
        showToast,
        getItemImage,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 bg-light-primary text-light-on-primary px-5 py-3 border border-light-outline-variant font-label text-label-md uppercase shadow-lg text-center sm:text-left"
        >
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
