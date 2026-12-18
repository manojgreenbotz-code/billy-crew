"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";

import { EASE, VIEWPORT } from "@/components/motion/primitives";

import styles from "./ProductShowcase.module.css";

/**
 * Callouts in the 1920 × 801 design space.
 * `line` runs from x1 to x2 at y; the dot sits at `dot`; the line grows away from the dot.
 */
const CALLOUTS = [
  { label: "Egyptian Cotton", dot: [782, 219.5], line: [371, 782], labelPos: { right: 1920 - 358, top: 219.5 }, from: "right" },
  { label: "Egyptian Cotton", dot: [1182, 352], line: [1182, 1591], labelPos: { left: 1547, top: 391 }, from: "left" },
  { label: "Egyptian Cotton", dot: [761, 467], line: [351, 761], labelPos: { right: 1920 - 324, top: 467 }, from: "right" },
] as const;

const u = (n: number) => `calc(${n} * var(--u))`;

export function ProductShowcase() {
  return (
    <section className={styles.section} aria-labelledby="showcase-title">
      <h2 id="showcase-title" className="sr-only">
        The Core Boxer Brief, made in Egyptian cotton
      </h2>

      <motion.div
        className={styles.mountains}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.2, delay: 0.9, ease: EASE }}
      >
        <Image src="/images/mountains-light.jpg" alt="" fill sizes="100vw" />
      </motion.div>

      <motion.div className={styles.stage} initial="hidden" whileInView="show" viewport={VIEWPORT}>
        <motion.div
          className={styles.product}
          variants={{ hidden: { opacity: 0, scale: 0.55 }, show: { opacity: 1, scale: 1 } }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          <Link href="/products/core-boxer-brief-black" aria-label="Shop the Core Boxer Brief in black">
            <Image
              src="/images/boxer.png"
              alt="Billy Crew black boxer brief with branded waistband"
              fill
              sizes="(max-width: 1023px) 80vw, 34vw"
            />
          </Link>
        </motion.div>

        {CALLOUTS.map((c, i) => {
          const delay = 1 + i * 0.2;
          return (
            <div key={i} className={styles.callout}>
              <motion.span
                className={styles.line}
                style={{
                  left: u(c.line[0]),
                  top: u(c.dot[1]),
                  width: u(c.line[1] - c.line[0]),
                  transformOrigin: c.from === "right" ? "100% 50%" : "0% 50%",
                }}
                variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 } }}
                transition={{ duration: 0.8, delay: delay + 0.15, ease: EASE }}
              />
              <motion.span
                className={styles.dot}
                style={{ left: u(c.dot[0]), top: u(c.dot[1]) }}
                variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
                transition={{ duration: 0.5, delay, ease: EASE }}
              />
              <motion.span
                className={styles.label}
                style={{
                  ...("left" in c.labelPos ? { left: u(c.labelPos.left) } : { right: u(c.labelPos.right) }),
                  top: u(c.labelPos.top),
                }}
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.6, delay: delay + 0.6, ease: EASE }}
              >
                {c.label}
              </motion.span>
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}
