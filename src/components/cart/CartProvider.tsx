"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition } from "react";

import {
  addToCartAction,
  getCartAction,
  removeCartLineAction,
  updateCartLineAction,
} from "@/app/actions/cart";
import type { Cart } from "@/lib/commerce/types";

type CartContextValue = {
  cart: Cart | null;
  isOpen: boolean;
  isPending: boolean;
  error: string | null;
  open: () => void;
  close: () => void;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  updateLine: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getCartAction().then(setCart).catch(() => setCart(null));
  }, []);

  const run = useCallback((task: () => Promise<Cart | null>) => {
    setError(null);
    startTransition(async () => {
      try {
        const next = await task();
        if (next) setCart(next);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }, []);

  const addItem = useCallback(
    async (variantId: string, quantity = 1) => {
      run(async () => {
        const next = await addToCartAction(variantId, quantity);
        setOpen(true);
        return next;
      });
    },
    [run],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      isOpen,
      isPending,
      error,
      open: () => setOpen(true),
      close: () => setOpen(false),
      addItem,
      updateLine: (lineId, quantity) => run(() => updateCartLineAction(lineId, quantity)),
      removeLine: (lineId) => run(() => removeCartLineAction(lineId)),
    }),
    [cart, isOpen, isPending, error, addItem, run],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
