"use client";

import { chapters } from "@/data/components";
import { CHAPTER_COUNT } from "@/lib/watch/animationConfig";
import { controls } from "@/lib/watch/controls";

/** Vertical chapter ticks on the right edge (desktop). Buttons move the scroll position. */
export function ChapterRail({ active }: { active: number }) {
  return (
    <nav
      aria-label="Chapters"
      className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-1 md:flex lg:right-8"
    >
      {chapters.map((c, i) => {
        const on = i === active;
        return (
          <button
            key={c.id}
            type="button"
            aria-label={`Go to ${String(i + 1).padStart(2, "0")}, ${c.name}`}
            aria-current={on ? "step" : undefined}
            onClick={() => controls.current?.goToStep(i)}
            className="group flex h-5 items-center gap-3"
          >
            <span
              className={`text-xs text-ivory transition-opacity duration-300 ${
                on ? "opacity-100" : "opacity-0 group-hover:opacity-70 group-focus-visible:opacity-70"
              }`}
            >
              {c.name}
            </span>
            <span
              className={`block h-px transition-all duration-500 ease-luxe ${
                on ? "w-8 bg-gold" : "w-3 bg-white/30 group-hover:w-5 group-hover:bg-white/60"
              }`}
            />
          </button>
        );
      })}
      <button
        type="button"
        aria-label="Go to the exploded overview"
        aria-current={active >= CHAPTER_COUNT ? "step" : undefined}
        onClick={() => controls.current?.goToStep(CHAPTER_COUNT)}
        className="group mt-1 flex h-5 items-center gap-3"
      >
        <span className={`text-xs text-ivory transition-opacity duration-300 ${active >= CHAPTER_COUNT ? "opacity-100" : "opacity-0 group-hover:opacity-70 group-focus-visible:opacity-70"}`}>
          Overview
        </span>
        <span className={`block h-px transition-all duration-500 ease-luxe ${active >= CHAPTER_COUNT ? "w-8 bg-gold" : "w-3 bg-white/30 group-hover:w-5"}`} />
      </button>
    </nav>
  );
}
