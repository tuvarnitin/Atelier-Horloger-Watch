"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { startSmoothScroll } from "@/lib/animations/smoothScroll";
import { hasWebGL } from "@/lib/hooks/webgl";
import { prefersReducedMotion } from "@/lib/hooks/useReducedMotion";
import { setUi, useUi } from "@/lib/watch/uiStore";
import { ComponentAnnotations } from "./watch/ComponentAnnotations";
import { DebugHud } from "./ui/DebugHud";
import { Intro } from "./ui/Intro";

// three.js and R3F are never evaluated on the server.
const WatchCanvas = dynamic(() => import("./watch/WatchCanvas"), { ssr: false });

/**
 * Orchestrator: decides between the full pinned 3D experience and the static
 * experience, mounts the fixed canvas, and builds the scroll timelines.
 */
export function Experience() {
  const { mode, staticReason } = useUi();

  // 1. Capability detection.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => {
      if (prefersReducedMotion()) setUi({ mode: "static", staticReason: "reduced-motion" });
      else if (!hasWebGL()) setUi({ mode: "static", staticReason: "no-webgl" });
      else setUi({ mode: "full", staticReason: null });
    };
    decide();
    mq.addEventListener("change", decide);
    return () => mq.removeEventListener("change", decide);
  }, []);

  // 2. Smooth (inertia) scrolling. Skipped for reduced motion; runs in static mode too.
  useEffect(() => {
    if (mode === "pending" || staticReason === "reduced-motion") return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    startSmoothScroll().then((c) => {
      if (cancelled) c();
      else cleanup = c;
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [mode, staticReason]);

  // 3. Timelines (only in full mode).
  useEffect(() => {
    if (mode !== "full") return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    import("@/lib/animations/buildExperience").then((m) => {
      if (cancelled) return;
      cleanup = m.buildExperience();
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [mode]);

  return (
    <>
      {mode === "full" && <WatchCanvas />}
      {mode === "full" && <ComponentAnnotations />}
      <Intro />
      <DebugHud />
    </>
  );
}
