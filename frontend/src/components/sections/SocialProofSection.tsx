import type { SocialProofSection as SocialProofSectionType } from "@/types/cms";

export function SocialProofSection({
  section,
  accentColor,
}: {
  section: SocialProofSectionType;
  accentColor: string;
}) {
  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-night py-20 text-white sm:py-24">
      <div className="pointer-events-none absolute -right-36 -top-40 h-[28rem] w-[28rem] rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -right-24 -top-28 h-[20rem] w-[20rem] rounded-full border border-white/10" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-white/50">
          Built for teams that move
        </p>
        <h2 className="mx-auto mt-4 max-w-3xl text-center font-display text-4xl leading-none tracking-tight text-white sm:text-5xl">
          {section.heading}
        </h2>

        {section.logos.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-y border-white/10 py-5">
            {section.logos.map((logo) => (
              <span
                key={logo}
                className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45"
              >
                {logo}
              </span>
            ))}
          </div>
        )}

        {section.stats.length > 0 && (
          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4">
            {section.stats.map((stat, idx) => (
              <div key={stat.label} className="relative text-center sm:text-left">
                {idx > 0 && (
                  <span className="absolute -left-3 top-2 hidden h-12 w-px bg-white/10 sm:block" />
                )}
                <div
                  className="font-display text-4xl leading-none tracking-tight sm:text-5xl"
                  style={{ color: accentColor }}
                >
                  {stat.value}
                </div>
                <div className="mt-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/50">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {section.testimonials.length > 0 && (
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {section.testimonials.map((t, idx) => (
              <blockquote
                key={`${t.author}-${idx}`}
                className="flex flex-col justify-between rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-7 sm:p-8"
              >
                <p className="font-display text-2xl leading-snug text-white/90 sm:text-3xl">
                  “{t.quote}”
                </p>
                <footer className="mt-7 border-t border-white/10 pt-4">
                  <div className="text-sm font-semibold text-white">
                    {t.author}
                  </div>
                  <div className="mt-1 text-[11px] text-white/50">
                    {t.role}, {t.company}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
