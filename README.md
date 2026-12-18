# Billy Crew

Landing page and storefront for Billy Crew, built from the Figma design
(`design/landing-reference.png`) and the prototype recording.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · CSS Modules · Motion (animations) · Lenis (smooth scroll)

```bash
npm install
cp .env.example .env.local   # COMMERCE_PROVIDER=local works out of the box
npm run dev                  # http://localhost:3000
```

## Pages

| Route | What it is |
| --- | --- |
| `/` | The landing page from Figma (hero, Billy Crew, About, Meet the Crew, The Brand, product showcase, contact/footer) |
| `/shop` | Product grid |
| `/products/[handle]` | Product page with size selector and Add to bag |
| `/api/revalidate` | Shopify webhook endpoint that refreshes cached products |

The **Menu** pill (fixed, bottom centre) opens the full-screen menu and the bag.

## How the landing page matches Figma

The Figma frame is 1920px wide. In CSS, `--u` is one Figma pixel scaled to the current
page width, so measurements copy straight across, e.g. `width: calc(496 * var(--u))`.
Below 1024px every section switches to a stacked mobile layout.

Animations follow the prototype recording:

- **Hero:** the background settles in, the headline letters assemble in random order, the yellow "Billy crew" script wipes on, and there's parallax on scroll.
- **Billy Crew:** the wordmarks rise out of masks, the model rises, the yellow line draws itself, and the tagline is revealed by black bars ("THAT MOVES" stays highlighted).
- **About / The Brand / Contact:** headings slide up line by line, and copy and lists fade in with a stagger.
- **Meet the Crew:** the cards slide in, then drift slowly in a loop (pauses on hover; swipe on mobile).
- **Product showcase:** the boxer scales in, the hotspot dots pop and pulse, and the callout lines draw out to their labels.
- **BC band:** the monogram rises out of the black band.

Everything respects the OS "reduce motion" setting.

## Commerce layer: switching to Shopify

All product and cart data goes through `src/lib/commerce/`:

```
src/lib/commerce/
  types.ts              Product / Variant / Cart types shaped like the Shopify Storefront API
  index.ts              picks the provider, caches catalog reads ("use cache" + tags)
  providers/local.ts    built-in sample catalog + in-memory cart (development only)
  providers/shopify.ts  Storefront API GraphQL: products, product, cart create/add/update/remove
src/app/actions/cart.ts server actions; cart id kept in an httpOnly cookie
```

The UI only uses these types, so going live on Shopify needs **no component changes**:

1. In Shopify admin → *Settings → Apps and sales channels → Develop apps*, create an app,
   enable the **Storefront API** scopes for products and cart, and copy the Storefront access token.
2. Set in `.env.local` (or your host's env settings):
   ```
   COMMERCE_PROVIDER=shopify
   SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
   SHOPIFY_STOREFRONT_ACCESS_TOKEN=...
   ```
3. Create products in Shopify with a **Size** option. Their handles become `/products/<handle>`.
   Update the showcase link in `src/components/landing/ProductShowcase.tsx` to your real handle.
4. (Optional) Add webhooks for *Product creation/update/deletion* → `https://<site>/api/revalidate`,
   and set `SHOPIFY_WEBHOOK_SECRET` so product changes appear without a redeploy.

Checkout uses Shopify's hosted checkout (`cart.checkoutUrl`). Until Shopify is connected,
the Checkout button is disabled.

## Assets

Images in `public/images/` were cut from the exported design PNG (subjects separated with
on-device segmentation). For best quality, replace them with the original photography from
Figma at the same file names. Everything will keep working.

## Still to fill in

- `CONTACT_EMAIL` and the social links in `src/components/landing/ContactFooter.tsx`
- `NEXT_PUBLIC_SITE_URL` for social share images
