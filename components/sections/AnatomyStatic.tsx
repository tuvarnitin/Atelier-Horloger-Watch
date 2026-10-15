import Image from "next/image";
import { StatusTag } from "@/components/watch/ComponentInfoPanel";
import { chapters, introContent } from "@/data/components";

/**
 * Non-pinned, non-3D version of the anatomy section: every component described
 * in order. Used for reduced motion, no WebGL, or a failed model load.
 */
export function AnatomyStatic() {
  return (
    <section id="anatomy" aria-labelledby="anatomy-heading" className="relative z-10 bg-obsidian px-5 py-24 md:px-10">
      <div className="mx-auto grid max-w-[1600px] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="label">Anatomy</p>
          <h2 id="anatomy-heading" className="display mt-4 text-[clamp(2.6rem,5vw,4.5rem)]">
            {introContent.headline}
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-silver">
            Seventeen components, in the order they leave the case from the crystal outward.
          </p>
          <div className="relative mt-10 aspect-square w-full max-w-sm">
            <Image src="/images/watch-poster.webp" alt="Atelier Horloger Reference 0001, dial view" fill sizes="24rem" className="object-contain" />
          </div>
        </div>

        <ol className="divide-y divide-white/10 border-y border-white/10">
          {chapters.map((c, i) => (
            <li key={c.id} className="grid gap-4 py-8 md:grid-cols-[4rem_1fr]">
              <span className="label tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-serif text-3xl text-ivory">{c.name}</h3>
                <p className="mt-1 font-serif text-lg italic text-gold">{c.headline}</p>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-silver">{c.overview}</p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-silver">{c.how}</p>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
                  {c.specs.map((s) => (
                    <div key={s.label} className="contents">
                      <dt className="text-muted">{s.label}</dt>
                      <dd className="text-ivory">{s.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-4 flex flex-wrap gap-2">
                  <StatusTag status={c.textStatus} />
                  <StatusTag status="model" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
