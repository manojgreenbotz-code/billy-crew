import "server-only";

import type {
  Cart,
  CartLine,
  CartLineInput,
  CartLineUpdateInput,
  CommerceImage,
  CommerceProvider,
  Money,
  Product,
  ProductVariant,
} from "../types";

/**
 * Local catalog used until Shopify is connected.
 *
 * Products are shaped exactly like Storefront API products, so replacing this
 * with `COMMERCE_PROVIDER=shopify` needs no UI changes. Carts are kept in
 * server memory: good enough for development, not for production.
 */

const CURRENCY = "USD";
const SIZES = ["S", "M", "L", "XL", "XXL"];

const money = (amount: number): Money => ({
  amount: amount.toFixed(2),
  currencyCode: CURRENCY,
});

const image = (url: string, altText: string, width: number, height: number): CommerceImage => ({
  url,
  altText,
  width,
  height,
});

type Seed = {
  handle: string;
  title: string;
  description: string;
  price: number;
  compareAt?: number;
  tags: string[];
  images: CommerceImage[];
  soldOutSizes?: string[];
};

const SEEDS: Seed[] = [
  {
    handle: "core-boxer-brief-black",
    title: "Core Boxer Brief — Black",
    description:
      "Our everyday essential in Egyptian cotton. Soft-touch feel, a branded waistband that stays put, and a fit that moves with you.",
    price: 29,
    tags: ["boxer-brief", "egyptian-cotton", "bestseller"],
    images: [
      image("/images/boxer.png", "Billy Crew black boxer brief", 1290, 930),
      image("/images/m-hero.png", "Model wearing the black boxer brief", 980, 1653),
    ],
  },
  {
    handle: "core-boxer-brief-white",
    title: "Core Boxer Brief — White",
    description:
      "The same considered construction in clean white. Breathable Egyptian cotton with a soft, structured pouch.",
    price: 29,
    tags: ["boxer-brief", "egyptian-cotton"],
    images: [
      image("/images/crew-1.jpg", "Model wearing the white boxer brief", 992, 1262),
      image("/images/crew-3.jpg", "White boxer brief, full length", 990, 1262),
    ],
    soldOutSizes: ["XXL"],
  },
  {
    handle: "everyday-trunk-black",
    title: "Everyday Trunk — Black",
    description:
      "A shorter leg for a cleaner line under everything. Thoughtful seams and a waistband that never digs in.",
    price: 25,
    compareAt: 32,
    tags: ["trunk", "egyptian-cotton"],
    images: [
      image("/images/crew-2.jpg", "Model wearing the black trunk", 992, 1262),
      image("/images/m-contact.png", "Black trunk detail", 1400, 2120),
    ],
  },
  {
    handle: "crew-tank-black",
    title: "Crew Tank — Black",
    description: "A ribbed tank cut for movement. Pairs with every Billy Crew essential.",
    price: 35,
    tags: ["tank", "top"],
    images: [image("/images/m-comfort.png", "Model wearing the black crew tank", 800, 1739)],
  },
];

function buildProduct(seed: Seed, index: number): Product {
  const productId = `gid://local/Product/${index + 1}`;
  const variants: ProductVariant[] = SIZES.map((size, i) => ({
    id: `gid://local/ProductVariant/${index + 1}${i + 1}`,
    title: size,
    availableForSale: !seed.soldOutSizes?.includes(size),
    selectedOptions: [{ name: "Size", value: size }],
    price: money(seed.price),
    compareAtPrice: seed.compareAt ? money(seed.compareAt) : null,
  }));

  return {
    id: productId,
    handle: seed.handle,
    title: seed.title,
    description: seed.description,
    descriptionHtml: `<p>${seed.description}</p>`,
    availableForSale: variants.some((v) => v.availableForSale),
    tags: seed.tags,
    options: [{ id: `${productId}/size`, name: "Size", values: SIZES }],
    variants,
    featuredImage: seed.images[0] ?? null,
    images: seed.images,
    priceRange: {
      minVariantPrice: money(seed.price),
      maxVariantPrice: money(seed.price),
    },
    seo: { title: null, description: null },
  };
}

const PRODUCTS: Product[] = SEEDS.map(buildProduct);

function findVariant(variantId: string) {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return null;
}

// ---- in-memory carts (dev only) -------------------------------------------

type StoredLine = { id: string; merchandiseId: string; quantity: number };
const globalForCarts = globalThis as unknown as { __billyCarts?: Map<string, StoredLine[]> };
const carts = (globalForCarts.__billyCarts ??= new Map<string, StoredLine[]>());

function toCart(cartId: string, stored: StoredLine[]): Cart {
  const lines: CartLine[] = [];
  let subtotal = 0;
  let quantity = 0;

  for (const line of stored) {
    const found = findVariant(line.merchandiseId);
    if (!found) continue;
    const lineTotal = Number(found.variant.price.amount) * line.quantity;
    subtotal += lineTotal;
    quantity += line.quantity;
    lines.push({
      id: line.id,
      quantity: line.quantity,
      cost: { totalAmount: money(lineTotal) },
      merchandise: {
        id: found.variant.id,
        title: found.variant.title,
        selectedOptions: found.variant.selectedOptions,
        product: {
          id: found.product.id,
          handle: found.product.handle,
          title: found.product.title,
          featuredImage: found.product.featuredImage,
        },
      },
    });
  }

  return {
    id: cartId,
    checkoutUrl: null,
    totalQuantity: quantity,
    lines,
    cost: { subtotalAmount: money(subtotal), totalAmount: money(subtotal) },
  };
}

function mustGet(cartId: string) {
  const stored = carts.get(cartId);
  if (!stored) throw new Error(`Cart ${cartId} not found`);
  return stored;
}

function merge(stored: StoredLine[], lines: CartLineInput[]) {
  for (const input of lines) {
    if (!findVariant(input.merchandiseId)) throw new Error("Unknown variant");
    const existing = stored.find((l) => l.merchandiseId === input.merchandiseId);
    if (existing) existing.quantity += input.quantity;
    else stored.push({ id: crypto.randomUUID(), ...input });
  }
}

export const localProvider: CommerceProvider = {
  name: "local",

  async getProducts({ first } = {}) {
    return first ? PRODUCTS.slice(0, first) : PRODUCTS;
  },

  async getProduct(handle) {
    return PRODUCTS.find((p) => p.handle === handle) ?? null;
  },

  async createCart(lines = []) {
    const id = `local-cart-${crypto.randomUUID()}`;
    const stored: StoredLine[] = [];
    merge(stored, lines);
    carts.set(id, stored);
    return toCart(id, stored);
  },

  async getCart(cartId) {
    const stored = carts.get(cartId);
    return stored ? toCart(cartId, stored) : null;
  },

  async addToCart(cartId, lines) {
    const stored = mustGet(cartId);
    merge(stored, lines);
    return toCart(cartId, stored);
  },

  async updateCart(cartId, lines: CartLineUpdateInput[]) {
    const stored = mustGet(cartId);
    for (const update of lines) {
      const line = stored.find((l) => l.id === update.id);
      if (line) line.quantity = update.quantity;
    }
    const next = stored.filter((l) => l.quantity > 0);
    carts.set(cartId, next);
    return toCart(cartId, next);
  },

  async removeFromCart(cartId, lineIds) {
    const next = mustGet(cartId).filter((l) => !lineIds.includes(l.id));
    carts.set(cartId, next);
    return toCart(cartId, next);
  },
};
