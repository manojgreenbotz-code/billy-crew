import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { localProvider } from "./providers/local";
import { shopifyProvider } from "./providers/shopify";
import type { CommerceProvider } from "./types";

export type * from "./types";

/** Cache tag for catalog data; the Shopify webhook route revalidates it. */
export const PRODUCTS_TAG = "products";

/** Switch backends with COMMERCE_PROVIDER=local | shopify (default: local). */
export const commerce: CommerceProvider =
  process.env.COMMERCE_PROVIDER === "shopify" ? shopifyProvider : localProvider;

// Catalog reads are cached; cart reads/writes are always live.

export async function getProducts(first?: number) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return commerce.getProducts({ first });
}

export async function getProduct(handle: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG, `product:${handle}`);
  return commerce.getProduct(handle);
}
