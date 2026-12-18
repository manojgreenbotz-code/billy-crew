"use server";

import { cookies } from "next/headers";

import { commerce, type Cart } from "@/lib/commerce";

const CART_COOKIE = "billy_cart_id";

async function setCartCookie(cartId: string) {
  (await cookies()).set(CART_COOKIE, cartId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

async function currentCart(): Promise<Cart | null> {
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return null;
  return commerce.getCart(cartId).catch(() => null);
}

export async function getCartAction(): Promise<Cart | null> {
  return currentCart();
}

export async function addToCartAction(variantId: string, quantity = 1): Promise<Cart> {
  if (!variantId || quantity < 1) throw new Error("Invalid cart line");
  const lines = [{ merchandiseId: variantId, quantity }];

  const cart = await currentCart();
  if (cart) return commerce.addToCart(cart.id, lines);

  const created = await commerce.createCart(lines);
  await setCartCookie(created.id);
  return created;
}

export async function updateCartLineAction(lineId: string, quantity: number): Promise<Cart | null> {
  const cart = await currentCart();
  if (!cart) return null;
  if (quantity <= 0) return commerce.removeFromCart(cart.id, [lineId]);
  return commerce.updateCart(cart.id, [{ id: lineId, quantity }]);
}

export async function removeCartLineAction(lineId: string): Promise<Cart | null> {
  const cart = await currentCart();
  if (!cart) return null;
  return commerce.removeFromCart(cart.id, [lineId]);
}
