import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CtaBannerSection as CtaBannerSectionType } from "@/types/cms";

export function CtaBannerSection({
  section,
  accentColor,
}: {
  section: CtaBannerSectionType;
  accentColor: string;
}) {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-3xl px-8 py-14 text-white shadow-lg sm:px-14 sm:py-16"
          style={{
            background: `linear-gradient(135deg, ${accentColor} 0%, #0f172a 100%)`,
          }}
        >
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {section.heading}
              </h2>
              <p className="mt-3 text-base text-white/85 sm:text-lg">
                {section.subheading}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={section.primaryCtaHref}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-slate-100"
              >
                {section.primaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {section.secondaryCtaLabel && section.secondaryCtaHref && (
                <Link
                  href={section.secondaryCtaHref}
                  className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {section.secondaryCtaLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
