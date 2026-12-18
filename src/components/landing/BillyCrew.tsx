"use client";

import Image from "next/image";
import { motion } from "motion/react";

import { EASE, Squiggle, VIEWPORT } from "@/components/motion/primitives";

import styles from "./BillyCrew.module.css";

// Drawn in the section's 1920 × 945 design space.
const SQUIGGLE =
  "M -20 440 C 80 380, 160 250, 260 285 S 360 470, 470 500 S 640 560, 730 430 S 900 250, 1010 290 S 1200 360, 1300 330 C 1420 300, 1460 640, 1330 640 C 1200 640, 1230 380, 1330 350 S 1600 280, 1700 400 S 1850 600, 1960 560";

const TAGLINE = [
  { text: "FASHION", highlight: false },
  { text: "THAT MOVES", highlight: true },
  { text: "WITH YOU", highlight: false },
];

export function BillyCrew() {
  return (
    <section className={styles.section} aria-label="Billy Crew">
      <h2 className="sr-only">Billy Crew — fashion that moves with you</h2>

      <motion.div className={styles.words} initial="hidden" whileInView="show" viewport={VIEWPORT}>
        <div className={`${styles.wordMask} ${styles.billy}`}>
          <motion.div
            className={styles.word}
            variants={{ hidden: { y: "105%" }, show: { y: "0%" } }}
            transition={{ duration: 1, ease: EASE }}
          >
            <Image src="/images/word-billy.png" alt="" fill sizes="(max-width: 1023px) 45vw, 27vw" />
          </motion.div>
        </div>
        <div className={`${styles.wordMask} ${styles.crew}`}>
          <motion.div
            className={styles.word}
            variants={{ hidden: { y: "105%" }, show: { y: "0%" } }}
            transition={{ duration: 1, delay: 0.12, ease: EASE }}
          >
            <Image src="/images/word-crew.png" alt="" fill sizes="(max-width: 1023px) 52vw, 31vw" />
          </motion.div>
        </div>
      </motion.div>

      <Squiggle className={styles.squiggle} viewBox="0 0 1920 945" d={SQUIGGLE} delay={0.5} duration={2} />

      <motion.div
        className={styles.model}
        initial={{ opacity: 0, y: "12%" }}
        whileInView={{ opacity: 1, y: "0%" }}
        viewport={VIEWPORT}
        transition={{ duration: 1.2, ease: EASE }}
      >
        <Image
          src="/images/m-hero.png"
          alt="Model wearing Billy Crew black boxer briefs"
          fill
          sizes="(max-width: 1023px) 70vw, 26vw"
        />
      </motion.div>

      <motion.p className={styles.tagline} initial="hidden" whileInView="show" viewport={VIEWPORT}>
        {TAGLINE.map((line, i) => (
          <span key={line.text} className={styles.taglineLine}>
            <motion.span
              className={line.highlight ? styles.taglineTextInverse : styles.taglineText}
              variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
              transition={{ duration: 0.01, delay: 1.1 + i * 0.15 }}
            >
              {line.text}
            </motion.span>
            <motion.span
              className={styles.bar}
              aria-hidden
              variants={{
                hidden: { clipPath: "inset(0 100% 0 0)" },
                show: {
                  clipPath: line.highlight
                    ? ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]
                    : ["inset(0 100% 0 0)", "inset(0 0% 0 0)", "inset(0 0% 0 100%)"],
                },
              }}
              transition={{
                duration: line.highlight ? 0.55 : 1.1,
                delay: 0.6 + i * 0.15,
                ease: EASE,
                times: line.highlight ? [0, 1] : [0, 0.45, 1],
              }}
            />
          </span>
        ))}
      </motion.p>

      <motion.span
        className={styles.rule}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.2, delay: 1.3, ease: EASE }}
      />
    </section>
  );
}
