"use client";

import { ChevronDown, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { CHAPTER_COUNT } from "@/lib/watch/animationConfig";
import { controls, goToSection } from "@/lib/watch/controls";

/**
 * Manual navigation. These controls only move the page scroll position; the
 * scroll position drives the 3D scene, so scroll and buttons never compete.
 */
export function ManualControls({ active }: { active: number }) {
  const go = (step: number) => controls.current?.goToStep(step);
  return (
    <div
      role="group"
      aria-label="Anatomy navigation"
      className="absolute inset-x-5 bottom-5 z-20 flex flex-wrap items-center gap-2 md:inset-x-auto md:bottom-8 md:left-10"
    >
      <button type="button" className="ctl" aria-label="Previous component" disabled={active <= -1} onClick={() => go(active - 1)}>
        <ChevronLeft size={18} />
        <span className="hidden lg:inline">Previous</span>
      </button>
      <button type="button" className="ctl" aria-label="Next component" disabled={active >= CHAPTER_COUNT} onClick={() => go(active + 1)}>
        <span className="hidden lg:inline">Next</span>
        <ChevronRight size={18} />
      </button>
      <button type="button" className="ctl" aria-label="Back to the assembled watch" disabled={active <= -1} onClick={() => go(-1)}>
        <RotateCcw size={16} />
        <span className="hidden lg:inline">Assembled</span>
      </button>
      <button type="button" className="ctl ml-auto md:ml-2" aria-label="Skip to the movement section" onClick={() => goToSection("movement")}>
        <span>Skip</span>
        <ChevronDown size={16} />
      </button>
    </div>
  );
}
