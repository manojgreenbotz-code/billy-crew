import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { getProducts } from "@/lib/commerce";
import { formatMoney } from "@/lib/commerce/format";

import styles from "../store.module.css";

export const metadata: Metadata = {
  title: "Shop",
  description: "Everyday essentials in Egyptian cotton.",
};

export default async function ShopPage() {
  const products = await getProducts();

  return (
    <main className={styles.store}>
      <header className={styles.storeHeader}>
        <Link href="/" className={styles.brand}>
          <Image src="/images/logo-white.png" alt="Billy Crew" width={84} height={60} />
        </Link>
        <p className={styles.eyebrow}>Shop / Essentials</p>
        <h1 className={styles.heading}>Made for real life.</h1>
      </header>

      <ul className={styles.grid}>
        {products.map((product) => {
          const compareAt = product.variants[0]?.compareAtPrice;
          return (
            <li key={product.id}>
              <Link href={`/products/${product.handle}`} className={styles.card}>
                <div className={styles.cardImage}>
                  {product.featuredImage && (
                    <Image
                      src={product.featuredImage.url}
                      alt={product.featuredImage.altText}
                      fill
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw"
                    />
                  )}
                  {!product.availableForSale && <span className={styles.badge}>Sold out</span>}
                </div>
                <div className={styles.cardMeta}>
                  <h2>{product.title}</h2>
                  <p>
                    {formatMoney(product.priceRange.minVariantPrice)}
                    {compareAt && <s>{formatMoney(compareAt)}</s>}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
