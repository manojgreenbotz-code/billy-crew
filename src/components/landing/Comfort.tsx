"use client";

import Image from "next/image";
import { motion } from "motion/react";

import { EASE, FadeUp, MaskLine, Squiggle, VIEWPORT } from "@/components/motion/primitives";

import styles from "./Comfort.module.css";

// Drawn in the section's 1920 × 714 design space.
const SQUIGGLE =
  "M -20 60 C 150 160, 220 420, 420 460 S 700 470, 790 330 C 860 220, 820 40, 930 20 C 1060 0, 1120 160, 1050 260 C 980 380, 880 300, 930 420 C 980 540, 1100 600, 1160 740";

const FEATURES = ["Considered fit", "Everyday feel", "Timeless form"];

export function Comfort() {
  return (
    <section id="brand" className={styles.section}>
      <div className={styles.copy}>
        <FadeUp className={styles.eyebrow} distance={12}>
          03 <span>/</span> The brand
        </FadeUp>
        <h2 className={styles.title}>
          <MaskLine>The right kind</MaskLine>
          <MaskLine delay={0.1}>of comfort.</MaskLine>
        </h2>
        <FadeUp className={styles.body} delay={0.3}>
          BILLY CREW is about the essentials you reach for every day. Clean design, considered details and a fit
          that moves with you — made to feel as good as it looks.
        </FadeUp>
      </div>

      <Squiggle className={styles.squiggle} viewBox="0 0 1920 714" d={SQUIGGLE} delay={0.4} duration={2.1} />

      <motion.div
        className={styles.model}
        initial={{ opacity: 0, y: "8%" }}
        whileInView={{ opacity: 1, y: "0%" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.3, ease: EASE }}
      >
        <Image
          src="/images/m-comfort.png"
          alt="Model in a black tank and Billy Crew boxer briefs, arms crossed"
          fill
          sizes="(max-width: 1023px) 70vw, 21vw"
        />
      </motion.div>

      <ol className={styles.features}>
        {FEATURES.map((feature, i) => (
          <motion.li
            key={feature}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.8, delay: 0.5 + i * 0.12, ease: EASE }}
          >
            <span className={styles.num}>0{i + 1}</span>
            {feature}
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
