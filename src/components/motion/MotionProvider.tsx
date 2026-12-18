"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";

/** Honour the OS "reduce motion" setting for every animation on the site. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Turns off the CSS failsafe in globals.css: JS animations are running.
    document.documentElement.dataset.hydrated = "";
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
