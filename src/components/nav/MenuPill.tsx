"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { useCart } from "@/components/cart/CartProvider";

import styles from "./MenuPill.module.css";

const LINKS = [
  { href: "/#top", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#crew", label: "The Crew" },
  { href: "/#brand", label: "The Brand" },
  { href: "/shop", label: "Shop" },
  { href: "/#contact", label: "Contact" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function MenuPill() {
  const [open, setOpen] = useState(false);
  const { cart, open: openCart } = useCart();
  const count = cart?.totalQuantity ?? 0;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.button
        className={styles.pill}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="site-menu"
        initial={{ y: 120, x: "-50%", opacity: 0 }}
        animate={{ y: 0, x: "-50%", opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.9, ease }}
      >
        <span className={styles.label}>{open ? "Close" : "Menu"}</span>
        {count > 0 && <span className={styles.badge}>{count}</span>}
        <span className={styles.knob} aria-hidden>
          <span className={open ? styles.barsOpen : styles.bars} />
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-menu"
            className={styles.overlay}
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease }}
            data-lenis-prevent
          >
            <ul className={styles.links}>
              {LINKS.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease }}
                >
                  <Link href={link.href} onClick={() => setOpen(false)}>
                    <span className={styles.index}>0{i + 1}</span>
                    {link.label}
                  </Link>
                </motion.li>
              ))}
              <motion.li
                initial={{ y: 60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25 + LINKS.length * 0.06, duration: 0.6, ease }}
              >
                <button
                  onClick={() => {
                    setOpen(false);
                    openCart();
                  }}
                >
                  <span className={styles.index}>0{LINKS.length + 1}</span>
                  Bag ({count})
                </button>
              </motion.li>
            </ul>
            <p className={styles.tagline}>Born to stand apart.</p>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
