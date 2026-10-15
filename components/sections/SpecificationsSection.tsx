import { StatusTag } from "@/components/watch/ComponentInfoPanel";
import { specifications, watchData } from "@/data/watch";

/** Section 07. Every row carries a visible status: model, placeholder or confirmed. */
export function SpecificationsSection() {
  return (
    <section id="specifications" aria-labelledby="spec-title" className="grain relative z-10 bg-graphite px-5 py-28 md:px-10 md:py-40">
      <div className="relative mx-auto max-w-[1400px]">
        <p className="label">Specifications</p>
        <h2 id="spec-title" className="display mt-4 text-[clamp(2.6rem,5vw,4.5rem)]">
          {watchData.reference}
        </h2>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
          {watchData.unitsNote} Rows marked as awaiting confirmation are not established by the supplied model and are
          shown so they can be filled in, not as product claims.
        </p>

        <div className="mt-16 grid gap-x-20 gap-y-14 md:grid-cols-2">
          {specifications.map((g) => (
            <section key={g.group} aria-labelledby={`spec-${g.group}`}>
              <h3 id={`spec-${g.group}`} className="font-serif text-3xl text-ivory">
                {g.group}
              </h3>
              <div className="hairline mt-4" />
              <dl className="mt-2 divide-y divide-white/10">
                {g.rows.map((r) => (
                  <div key={r.label} className="grid grid-cols-[minmax(0,9rem)_1fr] gap-x-6 gap-y-2 py-3.5 sm:grid-cols-[minmax(0,11rem)_1fr_auto]">
                    <dt className="text-sm text-muted">{r.label}</dt>
                    <dd className="text-sm text-ivory">{r.value}</dd>
                    <dd className="col-start-2 sm:col-start-3">
                      <StatusTag status={r.status} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
