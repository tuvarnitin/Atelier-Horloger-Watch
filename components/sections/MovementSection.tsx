/**
 * Section 04. In the full experience the fixed 3D canvas sits behind this
 * section and the camera drifts toward the movement stack (see the
 * "movement" timeline in lib/animations/buildExperience.ts). The text is
 * static and server-rendered.
 *
 * Honesty rules for this section:
 *  - the diagram is an ILLUSTRATION of how a mechanical watch works in general;
 *  - the lists say exactly which parts the supplied model does and does not contain.
 */

const flow = [
  { label: "Rotor", inModel: true },
  { label: "Mainspring", inModel: false },
  { label: "Gear train", inModel: true },
  { label: "Escapement", inModel: false },
  { label: "Balance wheel", inModel: true },
];

export function MovementSection() {
  return (
    <section id="movement" aria-labelledby="movement-title" className="relative z-10 min-h-[130svh] px-5 py-24 md:px-10 md:py-0">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-obsidian/80 md:bg-gradient-to-r md:from-obsidian/92 md:via-obsidian/55 md:to-transparent md:[background-size:62%_100%] md:bg-no-repeat md:bg-transparent" />
      <div className="relative mx-auto max-w-[1600px]">
        <div className="max-w-xl md:sticky md:top-28 md:py-10">
          <p className="label">Movement</p>
          <h2 id="movement-title" className="display mt-4 text-[clamp(2.6rem,5vw,4.5rem)]">
            Where the motion comes from.
          </h2>
          <p className="mt-6 text-base leading-relaxed text-silver">
            The dial and caseback both read automatic and self-winding. In a watch of that kind, wrist movement swings a
            weighted rotor; the rotor winds a spring; the spring&apos;s energy is released in even steps and carried to
            the hands.
          </p>

          <figure className="mt-8">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-3 text-sm" aria-label="Energy path in a mechanical watch">
              {flow.map((f, i) => (
                <li key={f.label} className="flex items-center gap-2">
                  <span
                    className={`border px-3 py-1.5 ${
                      f.inModel ? "border-gold text-ivory" : "border-dashed border-white/25 text-muted"
                    }`}
                  >
                    {f.label}
                  </span>
                  {i < flow.length - 1 && (
                    <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true" className="text-white/30">
                      <path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1" />
                    </svg>
                  )}
                </li>
              ))}
            </ol>
            <figcaption className="mt-3 text-xs leading-relaxed text-muted">
              Illustration of the general principle, not a depiction of this model&apos;s parts. Solid outline: present in
              the supplied model. Dashed: not modelled as a separate part.
            </figcaption>
          </figure>

          <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="text-ivory">In the model</dt>
            <dd className="text-silver">
              Movement body, main plate, 10 jewel parts, four gears, balance wheel (4 meshes) and rotor.
            </dd>
            <dt className="text-ivory">Not in the model</dt>
            <dd className="text-silver">
              A separate mainspring or barrel, an escapement (pallet fork and escape wheel), keyless works and bridges.
              The model does not say what each of its four gears does, so no gear ratios or beat rate are claimed.
            </dd>
          </dl>
        </div>
      </div>
    </section>
  );
}
