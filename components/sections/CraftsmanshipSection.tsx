import Image from "next/image";
import { watchData } from "@/data/watch";

/**
 * Section 05. Opaque: it covers the paused canvas. Every statement here is
 * either printed on the supplied model's textures or counted from its geometry.
 * No finishing, polishing or manufacturing claims are made, because the model
 * does not establish them.
 */
export function CraftsmanshipSection() {
  return (
    <section id="craft" aria-labelledby="craft-title" className="grain relative z-10 overflow-hidden bg-graphite px-5 py-28 md:px-10 md:py-40">
      <div className="relative mx-auto max-w-[1400px]">
        <p className="label">Craft</p>
        <h2 id="craft-title" className="display mt-4 max-w-3xl text-[clamp(2.6rem,6vw,5.5rem)]">
          What the model shows up close.
        </h2>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-silver">{watchData.unitsNote}</p>

        <div className="mt-24 grid items-center gap-12 md:grid-cols-2 md:gap-20">
          <div className="relative mx-auto aspect-square w-full max-w-md">
            <Image src="/images/dial-detail.webp" alt="Dial of the Atelier Horloger Reference 0001, with hour markers and a date window" fill sizes="(min-width: 768px) 28rem, 90vw" className="object-contain" />
          </div>
          <div>
            <h3 className="font-serif text-4xl text-ivory">The dial</h3>
            <p className="mt-4 max-w-md leading-relaxed text-silver">
              A printed dial with eleven applied markers and a date window at 3 o&apos;clock. The inscription reads{" "}
              {watchData.dialInscription.join(", ")}.
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">Taken from the model&apos;s dial texture.</p>
          </div>
        </div>

        <div className="mt-28 grid items-center gap-12 md:grid-cols-2 md:gap-20">
          <div className="md:order-2">
            <div className="relative mx-auto aspect-square w-full max-w-md">
              <Image src="/images/caseback-detail.webp" alt="Engraved caseback of the Atelier Horloger Reference 0001" fill sizes="(min-width: 768px) 28rem, 90vw" className="object-contain" />
            </div>
          </div>
          <div className="md:order-1">
            <h3 className="font-serif text-4xl text-ivory">The caseback</h3>
            <p className="mt-4 max-w-md leading-relaxed text-silver">
              Engraved around its edge and centre: {watchData.casebackInscription.join(", ")}. The serial number reads
              as a placeholder.
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">Taken from the model&apos;s caseback texture.</p>
          </div>
        </div>

        <div className="mt-28 grid gap-px bg-white/10 md:grid-cols-3">
          {[
            {
              title: "Bezel",
              text: "A ring of 120 repeated ridges runs around its edge, drawn as separate elements in the model.",
            },
            {
              title: "Case",
              text: "Twenty parts, including the lugs and the bars between them that hold the bracelet. Lug to lug it measures 52.4.",
            },
            {
              title: "Bracelet",
              text: "Thirty articulated link groups, fifteen per side with six parts each, closed by a clasp. The model does not state its material.",
            },
          ].map((b) => (
            <article key={b.title} className="bg-graphite p-8 md:p-10">
              <h3 className="font-serif text-3xl text-ivory">{b.title}</h3>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-silver">{b.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
