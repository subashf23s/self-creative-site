import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HeroSection as HeroSectionType } from "@/types/cms";

export function HeroSection({
  section,
  accentColor,
}: {
  section: HeroSectionType;
  accentColor: string;
}) {
  const isCentered = section.alignment !== "left";

  return (
    <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50 via-white to-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={
            isCentered ? "mx-auto max-w-3xl text-center" : "max-w-3xl text-left"
          }
        >
          {section.badge && (
            <span
              className="inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide"
              style={{
                backgroundColor: `${accentColor}15`,
                color: accentColor,
              }}
            >
              {section.badge}
            </span>
          )}
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            {section.headline}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
            {section.subheadline}
          </p>
          {(section.primaryCtaLabel || section.secondaryCtaLabel) && (
            <div
              className={`mt-9 flex flex-wrap gap-4 ${
                isCentered ? "justify-center" : "justify-start"
              }`}
            >
              {section.primaryCtaLabel && section.primaryCtaHref && (
                <Link
                  href={section.primaryCtaHref}
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accentColor }}
                >
                  {section.primaryCtaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              {section.secondaryCtaLabel && section.secondaryCtaHref && (
                <Link
                  href={section.secondaryCtaHref}
                  className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                >
                  {section.secondaryCtaLabel}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
