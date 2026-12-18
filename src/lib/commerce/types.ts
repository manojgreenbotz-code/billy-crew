/**
 * Commerce domain types.
 *
 * These deliberately mirror the Shopify Storefront API shapes (handles,
 * variants, selectedOptions, Money as string amounts, cart lines, checkoutUrl)
 * so the UI never has to change when the provider switches from the local
 * catalog to Shopify.
 */

export type Money = {
  amount: string; // decimal string, e.g. "29.00" (Shopify returns strings)
  currencyCode: string; // ISO 4217, e.g. "USD"
};

export type CommerceImage = {
  url: string;
  altText: string;
  width: number;
  height: number;
};

export type SelectedOption = {
  name: string; // e.g. "Size"
  value: string; // e.g. "M"
};

export type ProductOption = {
  id: string;
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string; // Shopify: gid://shopify/ProductVariant/...
  title: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
  compareAtPrice: Money | null;
};

export type Product = {
  id: string; // Shopify: gid://shopify/Product/...
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  availableForSale: boolean;
  tags: string[];
  options: ProductOption[];
  variants: ProductVariant[];
  featuredImage: CommerceImage | null;
  images: CommerceImage[];
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  seo: { title: string | null; description: string | null };
};

export type CartLine = {
  id: string;
  quantity: number;
  cost: { totalAmount: Money };
  merchandise: {
    id: string; // variant id
    title: string; // variant title
    selectedOptions: SelectedOption[];
    product: Pick<Product, "id" | "handle" | "title" | "featuredImage">;
  };
};

export type Cart = {
  id: string;
  checkoutUrl: string | null; // null until a real checkout exists (local provider)
  totalQuantity: number;
  lines: CartLine[];
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
  };
};

export type CartLineInput = { merchandiseId: string; quantity: number };
export type CartLineUpdateInput = { id: string; quantity: number };

/** Everything the storefront needs from a commerce backend. */
export interface CommerceProvider {
  readonly name: "local" | "shopify";
  getProducts(options?: { first?: number }): Promise<Product[]>;
  getProduct(handle: string): Promise<Product | null>;

  createCart(lines?: CartLineInput[]): Promise<Cart>;
  getCart(cartId: string): Promise<Cart | null>;
  addToCart(cartId: string, lines: CartLineInput[]): Promise<Cart>;
  updateCart(cartId: string, lines: CartLineUpdateInput[]): Promise<Cart>;
  removeFromCart(cartId: string, lineIds: string[]): Promise<Cart>;
}
