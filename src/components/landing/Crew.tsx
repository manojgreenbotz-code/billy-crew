"use client";

import Image from "next/image";
import { motion } from "motion/react";

import { EASE, FadeUp, MaskLine, VIEWPORT } from "@/components/motion/primitives";

import { CrewCarousel } from "./CrewCarousel";
import styles from "./Crew.module.css";

const PHOTOS = [
  { src: "/images/crew-1.jpg", alt: "Model in white Billy Crew boxer briefs against a dark background" },
  { src: "/images/crew-2.jpg", alt: "Model in an open white shirt and black briefs, seated on a concrete block" },
  { src: "/images/crew-3.jpg", alt: "Model in white boxer briefs standing in a bright studio" },
];

// Two copies so the strip can loop seamlessly.
const TRACK = [...PHOTOS, ...PHOTOS];

export function Crew() {
  return (
    <section id="crew" className={styles.section}>
      <div className={styles.head}>
        <FadeUp className={styles.eyebrow} distance={12}>
          02 <span>/</span> The campaign
        </FadeUp>
        <h2 className={styles.title}>
          <MaskLine>Meet the crew.</MaskLine>
        </h2>
        <FadeUp className={styles.aside} delay={0.25} distance={12}>
          A closer look at the fit.
          <br />A different kind of everyday.
        </FadeUp>
      </div>

      <div className={styles.viewport} aria-label="The campaign">
        <ul className={styles.track}>
          {TRACK.map((photo, i) => (
            <motion.li
              key={i}
              className={styles.card}
              aria-hidden={i >= PHOTOS.length}
              initial={{ opacity: 0, x: 160 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.1, delay: (i % PHOTOS.length) * 0.15, ease: EASE }}
            >
              <div className={styles.photo}>
                <Image
                  src={photo.src}
                  alt={i >= PHOTOS.length ? "" : photo.alt}
                  fill
                  sizes="(max-width: 1023px) 70vw, 26vw"
                />
              </div>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* Phones and tablets get a swipeable carousel instead of the drifting strip. */}
      <CrewCarousel photos={PHOTOS} />

      <motion.p
        className={styles.foot}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1, delay: 0.4 }}
      >
        Billy Crew <span>/</span> Made for real life
      </motion.p>
    </section>
  );
}
