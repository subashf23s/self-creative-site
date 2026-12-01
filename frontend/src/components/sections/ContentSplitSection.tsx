import Link from "next/link";
import { CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import type { ContentSplitSection as ContentSplitSectionType } from "@/types/cms";

export function ContentSplitSection({
  section,
  accentColor,
}: {
  section: ContentSplitSectionType;
  accentColor: string;
}) {
  const imageFirst = section.imagePosition === "left";

  return (
    <section className="bg-paper py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className={imageFirst ? "lg:order-2" : ""}>
            {section.eyebrow && (
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                style={{ color: accentColor }}
              >
                {section.eyebrow}
              </p>
            )}
            <h2 className="mt-3 font-display text-4xl leading-[.98] tracking-tight text-ink sm:text-5xl">
              {section.heading}
            </h2>
            <p className="mt-5 text-base leading-7 text-ink-soft">
              {section.body}
            </p>
            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-7 space-y-4">
                {section.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-ink">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0"
                      style={{ color: accentColor }}
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
            {section.ctaLabel && section.ctaHref && (
              <div className="mt-8">
                <Link
                  href={section.ctaHref}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                  style={{ backgroundColor: accentColor }}
                >
                  {section.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          <div className={imageFirst ? "lg:order-1" : ""}>
            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[2rem] bg-night p-8 text-white shadow-[0_30px_90px_-40px_rgba(18,40,43,0.7)]">
              <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(255,255,255,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
              <div className="absolute left-6 top-6 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
                Northstar / studio
              </div>
              <div className="relative w-full max-w-sm">
                <div className="mb-7 flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">
                  <span>Systems in motion</span>
                  <Sparkles className="h-3.5 w-3.5" style={{ color: accentColor }} />
                </div>
                <div className="space-y-3">
                  {["Strategy", "Design", "Engineering"].map((item, index) => (
                    <div
                      key={item}
                      className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3"
                    >
                      <span className="font-mono text-[10px] text-white/35">0{index + 1}</span>
                      <span className="h-px flex-1 bg-white/15" />
                      <span className="text-sm font-medium">{item}</span>
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
                    </div>
                  ))}
                </div>
                <p className="mt-6 font-display text-3xl leading-tight text-white/90">
                  {section.imageLabel || section.heading}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
