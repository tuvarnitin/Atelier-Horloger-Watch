"use client";

import { ChapterRail } from "@/components/watch/ChapterRail";
import { ComponentInfoPanel } from "@/components/watch/ComponentInfoPanel";
import { ManualControls } from "@/components/watch/ManualControls";
import { chapters } from "@/data/components";
import { CHAPTER_COUNT } from "@/lib/watch/animationConfig";
import { useUi } from "@/lib/watch/uiStore";
import { AnatomyStatic } from "./AnatomyStatic";

/**
 * Pinned for the whole disassembly. The 3D canvas is fixed behind this section;
 * everything here is the overlay: info panel, chapter rail and manual controls.
 */
export function AnatomySection() {
  const { mode, active } = useUi();
  if (mode === "static") return <AnatomyStatic />;

  const announcement =
    active < 0
      ? "Assembled watch."
      : active >= CHAPTER_COUNT
        ? "Exploded overview of all components."
        : `Component ${active + 1} of ${CHAPTER_COUNT}: ${chapters[active].name}.`;

  return (
    <section id="anatomy" aria-labelledby="anatomy-heading" className="relative z-10 h-[100svh] overflow-hidden">
      <h2 id="anatomy-heading" className="sr-only">
        Anatomy of the watch
      </h2>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent md:bg-gradient-to-r md:from-obsidian/92 md:via-obsidian/45 md:to-transparent md:[background-size:60%_100%] md:bg-no-repeat"
      />

      <div className="absolute inset-x-0 bottom-0 flex md:inset-y-0 md:right-auto md:w-[min(38rem,46vw)] md:items-center">
        <div data-lenis-prevent className="max-h-[44svh] w-full overflow-y-auto px-5 pb-24 pt-6 md:max-h-[calc(100svh-9rem)] md:px-10 md:pb-0 md:pt-0">
          <ComponentInfoPanel active={active} />
        </div>
      </div>

      <ChapterRail active={active} />
      <ManualControls active={active} />
    </section>
  );
}
