"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";

import { formatMoney } from "@/lib/commerce/format";

import { useCart } from "./CartProvider";
import styles from "./CartDrawer.module.css";

export function CartDrawer() {
  const { cart, isOpen, close, updateLine, removeLine, isPending, error } = useCart();
  const lines = cart?.lines ?? [];

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent
          >
            <header className={styles.header}>
              <h2>Your bag {cart?.totalQuantity ? `(${cart.totalQuantity})` : ""}</h2>
              <button onClick={close} className={styles.close} aria-label="Close bag">
                ×
              </button>
            </header>

            {lines.length === 0 ? (
              <div className={styles.empty}>
                <p>Your bag is empty.</p>
                <Link href="/shop" onClick={close} className={styles.cta}>
                  Shop essentials
                </Link>
              </div>
            ) : (
              <>
                <ul className={styles.lines} aria-busy={isPending}>
                  {lines.map((line) => {
                    const img = line.merchandise.product.featuredImage;
                    return (
                      <li key={line.id} className={styles.line}>
                        <div className={styles.thumb}>
                          {img && <Image src={img.url} alt={img.altText} fill sizes="96px" />}
                        </div>
                        <div className={styles.info}>
                          <Link href={`/products/${line.merchandise.product.handle}`} onClick={close}>
                            {line.merchandise.product.title}
                          </Link>
                          <span className={styles.variant}>
                            {line.merchandise.selectedOptions.map((o) => `${o.name}: ${o.value}`).join(" · ")}
                          </span>
                          <div className={styles.qty}>
                            <button
                              aria-label="Decrease quantity"
                              onClick={() => updateLine(line.id, line.quantity - 1)}
                            >
                              −
                            </button>
                            <span>{line.quantity}</span>
                            <button
                              aria-label="Increase quantity"
                              onClick={() => updateLine(line.id, line.quantity + 1)}
                            >
                              +
                            </button>
                            <button className={styles.remove} onClick={() => removeLine(line.id)}>
                              Remove
                            </button>
                          </div>
                        </div>
                        <span className={styles.price}>{formatMoney(line.cost.totalAmount)}</span>
                      </li>
                    );
                  })}
                </ul>

                <footer className={styles.footer}>
                  {error && <p className={styles.error}>{error}</p>}
                  <div className={styles.total}>
                    <span>Subtotal</span>
                    <span>{cart && formatMoney(cart.cost.subtotalAmount)}</span>
                  </div>
                  {cart?.checkoutUrl ? (
                    <a href={cart.checkoutUrl} className={styles.cta}>
                      Checkout
                    </a>
                  ) : (
                    <>
                      <button className={styles.cta} disabled>
                        Checkout
                      </button>
                      <p className={styles.note}>Checkout turns on once the Shopify store is connected.</p>
                    </>
                  )}
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
