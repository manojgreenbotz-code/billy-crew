"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { EASE, VIEWPORT } from "@/components/motion/primitives";

import styles from "./Crew.module.css";

type Photo = { src: string; alt: string };

/** Swipeable carousel for phones and tablets: snaps card by card, with dots and arrows. */
export function CrewCarousel({ photos }: { photos: Photo[] }) {
  const scroller = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  // Track which card is snapped into place.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => {
      const cards = Array.from(el.children) as HTMLElement[];
      const left = el.scrollLeft;
      let closest = 0;
      cards.forEach((card, i) => {
        if (Math.abs(card.offsetLeft - el.offsetLeft - left) < Math.abs(cards[closest].offsetLeft - el.offsetLeft - left)) {
          closest = i;
        }
      });
      setActive(closest);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const el = scroller.current;
      const card = el?.children[Math.max(0, Math.min(photos.length - 1, index))] as HTMLElement | undefined;
      if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
    },
    [photos.length],
  );

  return (
    <motion.div
      className={styles.carousel}
      role="region"
      aria-roledescription="carousel"
      aria-label="The campaign"
      initial={{ opacity: 0, x: 60 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 1, ease: EASE }}
    >
      <ul ref={scroller} className={styles.slides}>
        {photos.map((photo, i) => (
          <li
            key={photo.src}
            className={styles.slide}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${photos.length}`}
          >
            <div className={styles.photo}>
              <Image src={photo.src} alt={photo.alt} fill sizes="80vw" />
            </div>
          </li>
        ))}
      </ul>

      <div className={styles.controls}>
        <div className={styles.dots}>
          {photos.map((photo, i) => (
            <button
              key={photo.src}
              type="button"
              className={styles.dot}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <div className={styles.arrows}>
          <button type="button" aria-label="Previous photo" disabled={active === 0} onClick={() => goTo(active - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next photo"
            disabled={active === photos.length - 1}
            onClick={() => goTo(active + 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
