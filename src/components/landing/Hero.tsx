"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import { EASE } from "@/components/motion/primitives";

import styles from "./Hero.module.css";

const LINES = ["BORN TO", "STAND APART"];

// Deterministic "random" order so server and client render the same delays.
const jitter = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-60%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  let letterIndex = 0;

  return (
    <section ref={ref} id="top" className={styles.hero}>
      <motion.div className={styles.bg} style={{ y: bgY }}>
        <motion.div
          className={styles.bgInner}
          initial={{ scale: 1.15, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.4, ease: EASE }}
        >
          <Image
            src="/images/hero-bg.jpg"
            alt="An ibex standing on a rock in front of dark mountains"
            fill
            priority
            sizes="(max-width: 1023px) 1600px, 100vw"
            className={styles.bgImage}
          />
        </motion.div>
      </motion.div>

      <motion.div className={styles.content} style={{ y: textY, opacity: fade }}>
        <motion.div
          className={styles.logo}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: EASE }}
        >
          <Image src="/images/logo-white.png" alt="Billy Crew" fill sizes="150px" priority />
        </motion.div>

        <h1 className={styles.title} aria-label="Born to stand apart">
          {LINES.map((line) => (
            <span key={line} className={styles.line} aria-hidden>
              {line.split("").map((char, i) => {
                const n = letterIndex++;
                if (char === " ") return <span key={i} className={styles.space} />;
                return (
                  <motion.span
                    key={i}
                    className={styles.char}
                    initial={{ opacity: 0, y: jitter(n) > 0.5 ? "-0.35em" : "0.35em", filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
                    transition={{ duration: 0.55, delay: 0.35 + jitter(n) * 1.1, ease: EASE }}
                  >
                    {char}
                  </motion.span>
                );
              })}
            </span>
          ))}
        </h1>

        <motion.div
          className={styles.script}
          initial={{ clipPath: "inset(0 100% 0 0)", rotate: -4, scale: 0.9 }}
          animate={{ clipPath: "inset(0 0% 0 0)", rotate: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 1.55, ease: [0.65, 0, 0.35, 1] }}
        >
          <Image src="/images/script-billy-crew.png" alt="" fill sizes="305px" priority />
        </motion.div>
      </motion.div>
    </section>
  );
}
