"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/animations/smoothScroll";
import { prefersReducedMotion } from "@/lib/hooks/useReducedMotion";
import { setUi } from "@/lib/watch/uiStore";
import { watchData } from "@/data/watch";

const SEEN_KEY = "atelier-horloger-intro-seen";
const DURATION_MS = 2600;

/** Short, skippable brand intro. Shown once per session; never under reduced motion. */
export function Intro() {
  const [visible, setVisible] = useState(false);

  const finish = useCallback(() => {
    setVisible(false);
    document.documentElement.style.overflow = "";
    resumeSmoothScroll();
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* storage may be blocked; the intro simply shows again next visit */
    }
    setUi({ introDone: true });
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen || prefersReducedMotion()) {
      setUi({ introDone: true });
      return;
    }
    setVisible(true);
    document.documentElement.style.overflow = "hidden";
    pauseSmoothScroll();
    const timer = window.setTimeout(finish, DURATION_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      resumeSmoothScroll();
    };
  }, [finish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          role="dialog"
          aria-label="Introduction"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }}
        >
          <motion.div
            className="h-px w-48 origin-left bg-gold sm:w-72"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.p
            className="mt-8 font-serif text-3xl font-light tracking-[0.18em] text-ivory sm:text-5xl"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {watchData.brand}
          </motion.p>
          <motion.p
            className="label mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.9 }}
          >
            {watchData.reference}
          </motion.p>
          <button type="button" onClick={finish} className="label absolute bottom-10 px-4 py-2 hover:text-gold">
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
