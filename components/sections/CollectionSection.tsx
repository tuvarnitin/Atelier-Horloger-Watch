import Image from "next/image";
import { collection } from "@/data/watch";

/** Section 06. One reference only, so this is a single feature, not a grid of cards. */
export function CollectionSection() {
  return (
    <section id="collection" aria-labelledby="collection-title" className="relative z-10 bg-obsidian px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 md:grid-cols-[1.1fr_1fr] md:gap-24">
        <div className="relative mx-auto aspect-square w-full max-w-xl">
          <Image src="/images/watch-poster.webp" alt="Atelier Horloger Reference 0001, dial view" fill sizes="(min-width: 768px) 40rem, 90vw" className="object-contain" />
        </div>
        <div>
          <p className="label">Collection</p>
          <h2 id="collection-title" className="display mt-4 text-[clamp(2.6rem,5vw,4.5rem)]">
            {collection.name}
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-silver">{collection.summary}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {collection.facts.map((f) => (
              <li key={f} className="border border-white/15 px-3 py-1.5 text-sm text-silver">
                {f}
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-md text-xs leading-relaxed text-muted">
            No other references, prices or availability have been provided, so none are shown.
          </p>
        </div>
      </div>
    </section>
  );
}
