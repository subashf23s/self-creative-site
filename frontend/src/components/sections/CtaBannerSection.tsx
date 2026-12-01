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
    <section className="bg-paper py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="relative isolate overflow-hidden rounded-[2rem] px-7 py-12 text-white shadow-[0_26px_70px_-38px_rgba(18,40,43,0.7)] sm:px-12 sm:py-16"
          style={{
            backgroundColor: "#173234",
          }}
        >
          <div className="pointer-events-none absolute -right-24 -top-36 -z-10 h-96 w-96 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full border border-white/10" />
          <div
            className="absolute right-[19%] top-1/2 hidden h-2.5 w-2.5 -translate-y-1/2 rounded-full shadow-[0_0_30px_rgba(233,157,47,0.7)] lg:block"
            style={{ backgroundColor: accentColor }}
          />
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/55">
                The next move is yours
              </p>
              <h2 className="font-display text-4xl leading-[.98] tracking-tight sm:text-6xl">
                {section.heading}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
                {section.subheading}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={section.primaryCtaHref}
                className="inline-flex items-center gap-2 rounded-full bg-paper-light px-6 py-3.5 text-sm font-semibold text-ink shadow-sm transition-transform hover:-translate-y-0.5"
              >
                {section.primaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {section.secondaryCtaLabel && section.secondaryCtaHref && (
                <Link
                  href={section.secondaryCtaHref}
                  className="inline-flex items-center rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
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
