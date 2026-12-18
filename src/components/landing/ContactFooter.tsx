"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";

import { EASE, FadeUp, MaskLine } from "@/components/motion/primitives";

import styles from "./ContactFooter.module.css";

// Line breaks match the design on desktop; on mobile the text wraps naturally.
const MESSAGE = [
  "Every great connection starts",
  "with a conversation. Whether",
  "you’re curious about our essentials",
  "or need guidance, our crew is",
  "always ready to help you out.",
];

const CONTACT_EMAIL = "hello@billycrew.com"; // TODO: replace with the real inbox

export function ContactFooter() {
  return (
    <div className={styles.wrap}>
      <section id="contact" className={styles.contact} aria-labelledby="contact-title">
        <div className={styles.panel} aria-hidden />

        <div className={styles.copy}>
          <FadeUp className={styles.eyebrow} distance={12}>
            04 <span>/</span> The brand
          </FadeUp>
          <h2 id="contact-title" className={styles.message}>
            {MESSAGE.map((line, i) => (
              <MaskLine key={line} delay={0.08 * i} className={styles.messageLine}>
                {line}{" "}
              </MaskLine>
            ))}
          </h2>
          <FadeUp className={styles.actions} delay={0.5}>
            <a href={`mailto:${CONTACT_EMAIL}`} className={styles.button}>
              Contact us
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className={styles.arrow} aria-label="Email Billy Crew">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" />
              </svg>
            </a>
          </FadeUp>
        </div>
      </section>

      <motion.div
        className={styles.band}
        aria-hidden
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
      >
        <motion.div
          className={styles.bc}
          variants={{ hidden: { y: "100%" }, show: { y: "0%" } }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <Image src="/images/bc.png" alt="" fill sizes="(max-width: 1023px) 60vw, 28vw" />
        </motion.div>
      </motion.div>

      <motion.div
        className={styles.model}
        initial={{ opacity: 0, x: "10%" }}
        whileInView={{ opacity: 1, x: "0%" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <Image
          src="/images/m-contact.png"
          alt="Model in Billy Crew briefs pulling on a pair of jeans"
          fill
          sizes="(max-width: 1023px) 80vw, 37vw"
        />
      </motion.div>

      <footer className={styles.footer}>
        <ul className={styles.col}>
          <li>
            <Link href="/#crew">Models</Link>
          </li>
          <li>
            <Link href="/#about">About</Link>
          </li>
          <li>
            <Link href="/#contact">Contact us</Link>
          </li>
        </ul>
        <ul className={`${styles.col} ${styles.col2}`}>
          <li>
            <span>Copyrights</span>
            <span className={styles.small}>© 2026 Billy Crew</span>
          </li>
        </ul>
        <ul className={`${styles.col} ${styles.col3}`}>
          {/* TODO: point these at the real profiles */}
          <li>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              Instagram
            </a>
          </li>
          <li>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href="https://facebook.com" target="_blank" rel="noreferrer">
              Facebook
            </a>
          </li>
        </ul>
      </footer>
    </div>
  );
}
