"use client";

import { motion, type Variants } from "framer-motion";
import Image from "next/image";
import { goToSection } from "@/lib/watch/controls";
import { useUi } from "@/lib/watch/uiStore";
import { watchData } from "@/data/watch";

const container: Variants = {
  out: {},
  in: { transition: { staggerChildren: 0.14, delayChildren: 0.1 } },
};
const rise: Variants = {
  out: { opacity: 0, y: 28 },
  in: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
};

const staticNotes: Record<string, string> = {
  "reduced-motion": "Reduced motion is on, so the 3D animation is replaced by a still version.",
  "no-webgl": "3D is not available in this browser, so a still version is shown.",
  error: "The 3D model could not be loaded, so a still version is shown.",
};

export function Hero() {
  const { mode, modelReady, introDone, staticReason } = useUi();
  const posterVisible = mode !== "full" || !modelReady;
  const loading = mode === "full" && !modelReady;

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative z-10 flex min-h-[100svh] items-end overflow-hidden px-5 pb-20 pt-28 md:items-center md:px-10 md:pb-0"
    >
      {/* Poster: first paint, and the permanent fallback when 3D is unavailable. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-[8%] aspect-square w-[78vw] -translate-x-1/2 transition-opacity duration-[1400ms] ease-luxe md:left-auto md:right-[-4%] md:top-1/2 md:w-[min(74vh,56vw)] md:-translate-y-1/2 md:translate-x-0 ${
          posterVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <Image
          src="/images/watch-poster.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 56vw, 78vw"
          className="object-contain"
        />
      </div>

      {/* Legibility gradients over the canvas. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-transparent md:bg-gradient-to-r md:from-obsidian/90 md:via-obsidian/35 md:to-transparent"
      />

      <motion.div
        className="relative mx-auto w-full max-w-[1600px]"
        variants={container}
        initial="out"
        animate={introDone ? "in" : "out"}
      >
        <div className="max-w-xl">
          <motion.p variants={rise} className="label">
            {watchData.reference}
          </motion.p>
          <motion.h1 id="hero-title" variants={rise} className="display mt-5 text-[clamp(3.4rem,9vw,8rem)]">
            Atelier
            <br />
            Horloger
          </motion.h1>
          <motion.p variants={rise} className="mt-7 max-w-md font-serif text-xl leading-snug text-silver md:text-2xl">
            {watchData.tagline}
          </motion.p>
          <motion.div variants={rise} className="mt-10 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => goToSection("anatomy")}>
              Take it apart
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => goToSection("specifications")}>
              Specifications
            </button>
          </motion.div>

          {loading && (
            <div role="status" aria-live="polite" className="mt-10 flex items-center gap-4">
              <div className="relative h-px w-32 overflow-hidden bg-white/15">
                <div className="load-bar absolute inset-y-0 left-0 w-1/3 bg-gold" />
              </div>
              <span className="label">Loading the 3D model</span>
            </div>
          )}
          {mode === "static" && staticReason && (
            <p className="mt-10 max-w-sm text-xs leading-relaxed text-muted">{staticNotes[staticReason]}</p>
          )}
        </div>
      </motion.div>

      {mode === "full" && (
        <div aria-hidden="true" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
          <span className="label">Scroll</span>
          <span className="scroll-cue block h-10 w-px bg-gold" />
        </div>
      )}
    </section>
  );
}
