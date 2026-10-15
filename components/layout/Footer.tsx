import { SectionLink } from "@/components/ui/SectionLink";
import { watchData } from "@/data/watch";

export function Footer() {
  return (
    <footer id="site-footer" className="relative z-10 border-t border-white/10 bg-obsidian px-5 py-16 md:px-10">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-serif text-3xl tracking-[0.14em] text-ivory">{watchData.brand}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            {watchData.reference}. This page is a presentation built around a supplied 3D model. Measurements are
            taken from that model; items marked as placeholders are not confirmed product facts.
          </p>
        </div>
        <ul className="flex gap-8 text-sm text-silver">
          <li><SectionLink id="anatomy" className="hover:text-gold">Anatomy</SectionLink></li>
          <li><SectionLink id="movement" className="hover:text-gold">Movement</SectionLink></li>
          <li><SectionLink id="specifications" className="hover:text-gold">Specifications</SectionLink></li>
        </ul>
      </div>
      <p className="mx-auto mt-12 max-w-[1600px] text-xs text-muted">
        &copy; {new Date().getFullYear()} {watchData.brand}
      </p>
    </footer>
  );
}
