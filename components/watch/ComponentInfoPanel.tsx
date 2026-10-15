"use client";

import { AnimatePresence, motion } from "framer-motion";
import { chapters, introContent, overviewContent } from "@/data/components";
import { CHAPTER_COUNT } from "@/lib/watch/animationConfig";
import type { ChapterContent, ContentStatus } from "@/types/watch";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

const statusLabel: Record<ContentStatus, string> = {
  verified: "Confirmed",
  model: "Measured on the model",
  general: "General explanation",
  placeholder: "Awaiting confirmation",
};

export function StatusTag({ status }: { status: ContentStatus }) {
  const tone =
    status === "placeholder" ? "border-gold/50 text-gold" : "border-white/15 text-muted";
  return <span className={`inline-block border px-2 py-0.5 text-[0.65rem] tracking-wide ${tone}`}>{statusLabel[status]}</span>;
}

function Specs({ chapter }: { chapter: ChapterContent }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {chapter.specs.map((s) => (
        <div key={s.label} className="contents">
          <dt className="text-muted">{s.label}</dt>
          <dd className="text-ivory">
            {s.value}
            {s.status === "placeholder" && <span className="ml-2 text-gold">(placeholder)</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Left-hand (desktop) / bottom (mobile) information panel for the active step. */
export function ComponentInfoPanel({ active }: { active: number }) {
  const reduced = useReducedMotion();
  const isIntro = active < 0;
  const isOverview = active >= CHAPTER_COUNT;
  const chapter = !isIntro && !isOverview ? chapters[active] : null;

  const key = isIntro ? "intro" : isOverview ? "overview" : chapter!.id;
  const motionProps = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
      };

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={key} {...motionProps}>
        {chapter ? (
          <>
            <p className="label tabular-nums">
              {String(active + 1).padStart(2, "0")} / {CHAPTER_COUNT}
            </p>
            <h3 className="display mt-3 text-[clamp(2.2rem,4.4vw,4rem)]">{chapter.name}</h3>
            <p className="mt-3 font-serif text-xl italic leading-snug text-gold md:text-2xl">{chapter.headline}</p>
            <p className="mt-5 text-[0.95rem] leading-relaxed text-silver">{chapter.overview}</p>

            <div className="mt-5 text-[0.95rem] leading-relaxed text-silver">
              <h3 className="mb-1 text-sm text-ivory">How it works</h3>
              <p>{chapter.how}</p>
            </div>

            <div className="mt-5 hidden text-[0.95rem] leading-relaxed text-silver md:block">
              <h3 className="mb-1 text-sm text-ivory">Why it matters</h3>
              <p>{chapter.importance}</p>
            </div>

            {chapter.material && (
              <p className="mt-4 hidden text-sm text-silver md:block">
                <span className="text-ivory">Material: </span>
                {chapter.material}
              </p>
            )}

            <div className="mt-6 hidden md:block">
              <div className="hairline mb-4" />
              <Specs chapter={chapter} />
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusTag status={chapter.textStatus} />
                <StatusTag status="model" />
              </div>
            </div>

            <details className="mt-4 md:hidden">
              <summary className="cursor-pointer text-sm text-gold">Why it matters and measurements</summary>
              <p className="mt-3 text-sm leading-relaxed text-silver">{chapter.importance}</p>
              <div className="mt-4">
                <Specs chapter={chapter} />
              </div>
            </details>
          </>
        ) : (
          <>
            <p className="label">{isIntro ? "Assembled" : "Exploded view"}</p>
            <h3 className="display mt-3 text-[clamp(2.2rem,4.4vw,4rem)]">
              {isIntro ? introContent.name : overviewContent.name}
            </h3>
            <p className="mt-3 font-serif text-xl italic leading-snug text-gold md:text-2xl">
              {isIntro ? introContent.headline : overviewContent.headline}
            </p>
            <p className="mt-5 text-[0.95rem] leading-relaxed text-silver">
              {isIntro ? introContent.body : overviewContent.body}
            </p>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
