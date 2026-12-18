"use client";

import { motion, type HTMLMotionProps } from "motion/react";

export const EASE = [0.22, 1, 0.36, 1] as const;
export const VIEWPORT = { once: true, amount: 0.35 } as const;

type MaskLineProps = {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  /** Animate immediately on mount instead of when scrolled into view. */
  onMount?: boolean;
  as?: "span" | "div";
};

/** A line of text that slides up out of a clipping mask. */
export function MaskLine({ children, delay = 0, duration = 0.9, className, onMount, as = "span" }: MaskLineProps) {
  const Wrapper = as === "div" ? motion.div : motion.span;
  const trigger = onMount ? { animate: "show" } : { whileInView: "show", viewport: VIEWPORT };
  return (
    <Wrapper
      className={className}
      style={{ display: "block", overflow: "hidden", paddingBottom: "0.06em", marginBottom: "-0.06em" }}
      initial="hidden"
      {...trigger}
    >
      <motion.span
        style={{ display: "block", willChange: "transform" }}
        variants={{ hidden: { y: "110%" }, show: { y: "0%" } }}
        transition={{ duration, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </Wrapper>
  );
}

type FadeUpProps = HTMLMotionProps<"div"> & { delay?: number; distance?: number };

/** Fade + rise when scrolled into view. */
export function FadeUp({ delay = 0, distance = 30, transition, ...props }: FadeUpProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.9, delay, ease: EASE, ...transition }}
      {...props}
    />
  );
}

type SquiggleProps = {
  d: string;
  viewBox: string;
  className?: string;
  delay?: number;
  duration?: number;
  strokeWidth?: number;
};

/** The hand-drawn yellow brand line, drawn on when it scrolls into view. */
export function Squiggle({ d, viewBox, className, delay = 0, duration = 1.8, strokeWidth = 9 }: SquiggleProps) {
  return (
    <svg className={className} viewBox={viewBox} fill="none" aria-hidden preserveAspectRatio="none">
      <motion.path
        d={d}
        stroke="var(--c-yellow)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{
          pathLength: { duration, delay, ease: [0.65, 0, 0.35, 1] },
          opacity: { duration: 0.01, delay },
        }}
      />
    </svg>
  );
}
