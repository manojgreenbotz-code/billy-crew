import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCart } from "@/components/cart/AddToCart";
import { getProduct, getProducts } from "@/lib/commerce";

import styles from "../../store.module.css";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) return {};
  return {
    title: product.seo.title ?? product.title,
    description: product.seo.description ?? product.description,
    openGraph: product.featuredImage ? { images: [product.featuredImage.url] } : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  return (
    <main className={styles.store}>
      <header className={styles.storeHeaderSlim}>
        <Link href="/" className={styles.brand}>
          <Image src="/images/logo-white.png" alt="Billy Crew" width={84} height={60} />
        </Link>
        <Link href="/shop" className={styles.back}>
          ← All essentials
        </Link>
      </header>

      <div className={styles.product}>
        <div className={styles.gallery}>
          {product.images.map((img, i) => (
            <div key={img.url} className={styles.galleryItem}>
              <Image
                src={img.url}
                alt={img.altText}
                fill
                priority={i === 0}
                sizes="(max-width: 900px) 100vw, 55vw"
              />
            </div>
          ))}
        </div>

        <div className={styles.details}>
          <p className={styles.eyebrow}>{product.tags.includes("egyptian-cotton") ? "Egyptian cotton" : "Essentials"}</p>
          <h1 className={styles.productTitle}>{product.title}</h1>
          <AddToCart product={product} />
          <div className={styles.description} dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
          <ul className={styles.perks}>
            <li>— Soft-touch feel</li>
            <li>— Thoughtful construction</li>
            <li>— Comfort that moves</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
