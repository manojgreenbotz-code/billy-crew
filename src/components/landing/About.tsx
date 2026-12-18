"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import { EASE, FadeUp, MaskLine, VIEWPORT } from "@/components/motion/primitives";

import styles from "./About.module.css";

const POINTS = ["Soft-touch feel", "Thoughtful construction", "Comfort that moves"];

export function About() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imageX = useTransform(scrollYProgress, [0, 1], ["4%", "-3%"]);

  return (
    <section ref={ref} id="about" className={styles.section}>
      <motion.div
        className={styles.image}
        initial={{ opacity: 0, x: "12%" }}
        whileInView={{ opacity: 1, x: "0%" }}
        viewport={VIEWPORT}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <motion.div className={styles.imageInner} style={{ x: imageX }}>
          <Image
            src="/images/about-goat.jpg"
            alt="An ibex standing on a cliff edge above misty mountains"
            fill
            sizes="(max-width: 1023px) 100vw, 68vw"
          />
        </motion.div>
      </motion.div>

      <div className={styles.copy}>
        <FadeUp className={styles.eyebrow} distance={12}>
          1 / About
        </FadeUp>
        <h2 className={styles.title}>
          <MaskLine>Details make</MaskLine>
          <MaskLine delay={0.1}>the difference.</MaskLine>
        </h2>
        <FadeUp delay={0.3} className={styles.body}>
          Good essentials start with the details. From the feel of the fabric to the finish of every seam, we
          believe quality should be noticed in how it wears — not just how it looks.
        </FadeUp>
        <ul className={styles.points}>
          {POINTS.map((point, i) => (
            <motion.li
              key={point}
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.7, delay: 0.45 + i * 0.12, ease: EASE }}
            >
              <span className={styles.dash} aria-hidden />
              {point}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
