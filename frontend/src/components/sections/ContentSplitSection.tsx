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
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className={imageFirst ? "lg:order-2" : ""}>
            {section.eyebrow && (
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: accentColor }}
              >
                {section.eyebrow}
              </p>
            )}
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {section.heading}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              {section.body}
            </p>
            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-6 space-y-3">
                {section.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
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
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accentColor }}
                >
                  {section.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          <div className={imageFirst ? "lg:order-1" : ""}>
            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-100 via-white to-slate-100 p-8 shadow-sm">
              <div className="text-center">
                <div
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-md"
                  style={{ backgroundColor: accentColor }}
                >
                  <Sparkles className="h-7 w-7" />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-700">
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
