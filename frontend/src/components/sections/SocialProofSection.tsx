import type { SocialProofSection as SocialProofSectionType } from "@/types/cms";

export function SocialProofSection({
  section,
  accentColor,
}: {
  section: SocialProofSectionType;
  accentColor: string;
}) {
  return (
    <section className="border-y border-slate-100 bg-slate-50/70 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {section.heading}
        </h2>

        {section.logos.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {section.logos.map((logo) => (
              <span
                key={logo}
                className="text-sm font-bold uppercase tracking-widest text-slate-400"
              >
                {logo}
              </span>
            ))}
          </div>
        )}

        {section.stats.length > 0 && (
          <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {section.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-xs"
              >
                <div
                  className="text-3xl font-bold tracking-tight sm:text-4xl"
                  style={{ color: accentColor }}
                >
                  {stat.value}
                </div>
                <div className="mt-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {section.testimonials.length > 0 && (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {section.testimonials.map((t, idx) => (
              <blockquote
                key={`${t.author}-${idx}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-xs"
              >
                <p className="text-base leading-relaxed text-slate-700">
                  “{t.quote}”
                </p>
                <footer className="mt-6 border-t border-slate-100 pt-4">
                  <div className="text-sm font-semibold text-slate-950">
                    {t.author}
                  </div>
                  <div className="text-xs text-slate-500">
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
