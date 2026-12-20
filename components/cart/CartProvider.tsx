'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STITCH_IMG_WALLET, STITCH_IMG_WATCH } from '@/lib/client-constants';
import { CartDrawer } from './CartDrawer';

export interface StoredCartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  stock: number;
  imageUrl: string;
  quantity: number;
}

interface CartContextValue {
  items: StoredCartItem[];
  totalCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<StoredCartItem, 'quantity'>, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'shopease_cart_v1';

// Seeded with the exact 2 items from Stitch Checkout___Midtrans_Snap.html (Rp 805.000 subtotal)
const DEFAULT_CART: StoredCartItem[] = [
  {
    productId: 'prod-watch-40',
    slug: 'jam-tangan-analog-kulit-40mm',
    name: 'Jam Tangan Analog Kulit 40mm',
    price: 540000,
    stock: 14,
    imageUrl: STITCH_IMG_WATCH,
    quantity: 1,
  },
  {
    productId: 'prod-wallet-bifold',
    slug: 'dompet-kulit-bifold-nabati',
    name: 'Dompet Kulit Bifold Nabati',
    price: 265000,
    stock: 22,
    imageUrl: STITCH_IMG_WALLET,
    quantity: 1,
  },
];

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<StoredCartItem[]>(DEFAULT_CART);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as StoredCartItem[];
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const addItem = useCallback(
    (incoming: Omit<StoredCartItem, 'quantity'>, qty = 1) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === incoming.productId);
        if (existing) {
          const nextQty = Math.min(incoming.stock, existing.quantity + qty);
          return prev.map((i) =>
            i.productId === incoming.productId
              ? { ...i, ...incoming, quantity: nextQty }
              : i
          );
        }
        return [
          ...prev,
          { ...incoming, quantity: Math.min(Math.max(1, qty), Math.max(1, incoming.stock)) },
        ];
      });
      showToast(`${incoming.name} ditambahkan ke keranjang`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const clamped = Math.min(item.stock, Math.max(0, quantity));
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
      <CartDrawer />
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-md bg-[#211A1B] text-[#FFF8F7] border-2 border-[#211A1B] shadow-brutal-sm text-sm font-semibold"
        >
          {toast}
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
