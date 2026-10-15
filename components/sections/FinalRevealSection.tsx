"use client";

import { goToSection, controls } from "@/lib/watch/controls";
import { useUi } from "@/lib/watch/uiStore";
import { watchData } from "@/data/watch";
import Image from "next/image";

/**
 * Pinned in full mode: the exploded watch rebuilds in reverse order while the
 * scene is driven by scroll (see lib/animations/buildExperience.ts).
 * In static mode it is a plain closing section with the poster.
 */
export function FinalRevealSection() {
  const { mode } = useUi();
  const isStatic = mode === "static";

  return (
    <section
      id="final"
      aria-labelledby="final-title"
      className={`relative z-10 flex items-end overflow-hidden px-5 pb-16 md:items-center md:px-10 md:pb-0 ${
        isStatic ? "min-h-[80svh] bg-obsidian py-24" : "h-[100svh]"
      }`}
    >
      {isStatic && (
        <div aria-hidden="true" className="pointer-events-none absolute right-[-4%] top-1/2 aspect-square w-[min(60vh,70vw)] -translate-y-1/2 opacity-80">
          <Image src="/images/watch-poster.webp" alt="" fill sizes="50vw" className="object-contain" />
        </div>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 " />

      <div id="final-copy" className="relative mx-auto w-full max-w-[1600px]">
        <div className="max-w-xl">
          <p className="label">Reassembled</p>
          <h2 id="final-title" className="display mt-5 text-[clamp(2.6rem,6vw,5.5rem)]">
            Every part back in its place.
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-silver">
            {watchData.reference} is made of the seventeen pieces you just saw, plus a bracelet. Take the tour again, or
            read the specifications.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => (controls.current ? controls.current.goToStep(-1) : goToSection("anatomy"))}
            >
              Explore the mechanics again
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => goToSection("specifications")}>
              Specifications
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
