import "server-only";

import type {
  Cart,
  CartLine,
  CommerceImage,
  CommerceProvider,
  Product,
} from "../types";

/**
 * Shopify Storefront API provider.
 *
 * Enable with:
 *   COMMERCE_PROVIDER=shopify
 *   SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
 *   SHOPIFY_STOREFRONT_ACCESS_TOKEN=<public Storefront API token>
 *   SHOPIFY_API_VERSION=2026-10   (optional)
 *
 * Products come back in the same shape as the local catalog (see ../types).
 */

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2026-10";

type Edges<T> = { edges: { node: T }[] };
const nodes = <T,>(connection: Edges<T>) => connection.edges.map((e) => e.node);

async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!domain || !token) {
    throw new Error(
      "Shopify is not configured: set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN.",
    );
  }

  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store", // caching is handled by `use cache` in ../index.ts
  });

  const body = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (!res.ok || body.errors?.length) {
    const message = body.errors?.map((e) => e.message).join("; ") ?? res.statusText;
    throw new Error(`Shopify Storefront API error: ${message}`);
  }
  return body.data as T;
}

// ---- fragments ---------------------------------------------------------------

const IMAGE = /* GraphQL */ `
  fragment image on Image { url altText width height }
`;

const PRODUCT = /* GraphQL */ `
  fragment product on Product {
    id
    handle
    title
    description
    descriptionHtml
    availableForSale
    tags
    options { id name optionValues { name } }
    priceRange {
      minVariantPrice { amount currencyCode }
      maxVariantPrice { amount currencyCode }
    }
    variants(first: 100) {
      edges {
        node {
          id
          title
          availableForSale
          selectedOptions { name value }
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
        }
      }
    }
    featuredImage { ...image }
    images(first: 20) { edges { node { ...image } } }
    seo { title description }
  }
  ${IMAGE}
`;

const CART = /* GraphQL */ `
  fragment cart on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount { amount currencyCode }
      totalAmount { amount currencyCode }
    }
    lines(first: 100) {
      edges {
        node {
          id
          quantity
          cost { totalAmount { amount currencyCode } }
          merchandise {
            ... on ProductVariant {
              id
              title
              selectedOptions { name value }
              product { id handle title featuredImage { ...image } }
            }
          }
        }
      }
    }
  }
  ${IMAGE}
`;

// ---- normalizers -------------------------------------------------------------

type RawImage = { url: string; altText: string | null; width: number; height: number };
const toImage = (img: RawImage | null, fallbackAlt: string): CommerceImage | null =>
  img ? { url: img.url, altText: img.altText ?? fallbackAlt, width: img.width, height: img.height } : null;

type RawProduct = Omit<Product, "options" | "variants" | "images" | "featuredImage"> & {
  options: { id: string; name: string; optionValues: { name: string }[] }[];
  variants: Edges<Product["variants"][number]>;
  images: Edges<RawImage>;
  featuredImage: RawImage | null;
};

function toProduct(raw: RawProduct): Product {
  return {
    ...raw,
    options: raw.options.map((o) => ({ id: o.id, name: o.name, values: o.optionValues.map((v) => v.name) })),
    variants: nodes(raw.variants),
    featuredImage: toImage(raw.featuredImage, raw.title),
    images: nodes(raw.images).map((img) => toImage(img, raw.title)!),
  };
}

type RawCart = Omit<Cart, "lines"> & {
  lines: Edges<
    Omit<CartLine, "merchandise"> & {
      merchandise: Omit<CartLine["merchandise"], "product"> & {
        product: { id: string; handle: string; title: string; featuredImage: RawImage | null };
      };
    }
  >;
};

function toCart(raw: RawCart): Cart {
  return {
    ...raw,
    lines: nodes(raw.lines).map((line) => ({
      ...line,
      merchandise: {
        ...line.merchandise,
        product: {
          ...line.merchandise.product,
          featuredImage: toImage(line.merchandise.product.featuredImage, line.merchandise.product.title),
        },
      },
    })),
  };
}

type UserError = { field: string[] | null; message: string };
function assertNoUserErrors(errors: UserError[]) {
  if (errors.length) throw new Error(errors.map((e) => e.message).join("; "));
}

// ---- provider ------------------------------------------------------------------

export const shopifyProvider: CommerceProvider = {
  name: "shopify",

  async getProducts({ first = 50 } = {}) {
    const data = await storefront<{ products: Edges<RawProduct> }>(
      `query getProducts($first: Int!) {
        products(first: $first, sortKey: BEST_SELLING) { edges { node { ...product } } }
      }
      ${PRODUCT}`,
      { first },
    );
    return nodes(data.products).map(toProduct);
  },

  async getProduct(handle) {
    const data = await storefront<{ product: RawProduct | null }>(
      `query getProduct($handle: String!) { product(handle: $handle) { ...product } }
      ${PRODUCT}`,
      { handle },
    );
    return data.product ? toProduct(data.product) : null;
  },

  async createCart(lines = []) {
    const data = await storefront<{ cartCreate: { cart: RawCart; userErrors: UserError[] } }>(
      `mutation cartCreate($lines: [CartLineInput!]) {
        cartCreate(input: { lines: $lines }) { cart { ...cart } userErrors { field message } }
      }
      ${CART}`,
      { lines },
    );
    assertNoUserErrors(data.cartCreate.userErrors);
    return toCart(data.cartCreate.cart);
  },

  async getCart(cartId) {
    const data = await storefront<{ cart: RawCart | null }>(
      `query getCart($cartId: ID!) { cart(id: $cartId) { ...cart } }
      ${CART}`,
      { cartId },
    );
    return data.cart ? toCart(data.cart) : null;
  },

  async addToCart(cartId, lines) {
    const data = await storefront<{ cartLinesAdd: { cart: RawCart; userErrors: UserError[] } }>(
      `mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ...cart } userErrors { field message } }
      }
      ${CART}`,
      { cartId, lines },
    );
    assertNoUserErrors(data.cartLinesAdd.userErrors);
    return toCart(data.cartLinesAdd.cart);
  },

  async updateCart(cartId, lines) {
    const data = await storefront<{ cartLinesUpdate: { cart: RawCart; userErrors: UserError[] } }>(
      `mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ...cart } userErrors { field message } }
      }
      ${CART}`,
      { cartId, lines },
    );
    assertNoUserErrors(data.cartLinesUpdate.userErrors);
    return toCart(data.cartLinesUpdate.cart);
  },

  async removeFromCart(cartId, lineIds) {
    const data = await storefront<{ cartLinesRemove: { cart: RawCart; userErrors: UserError[] } }>(
      `mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
        cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ...cart } userErrors { field message } }
      }
      ${CART}`,
      { cartId, lineIds },
    );
    assertNoUserErrors(data.cartLinesRemove.userErrors);
    return toCart(data.cartLinesRemove.cart);
  },
};
