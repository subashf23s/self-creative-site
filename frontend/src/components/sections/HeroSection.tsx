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
    <section className="relative isolate overflow-hidden border-b border-line bg-paper py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -right-36 -top-44 h-[32rem] w-[32rem] rounded-full border border-ink/5" />
      <div className="pointer-events-none absolute -right-20 -top-28 h-[25rem] w-[25rem] rounded-full border border-ink/5" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`grid items-center gap-12 ${
            isCentered ? "grid-cols-1" : "lg:grid-cols-[1.02fr_.98fr]"
          }`}
        >
          <div
            className={
              isCentered
                ? "mx-auto max-w-5xl text-center"
                : "relative z-10 max-w-2xl text-left"
            }
          >
            {section.badge && (
              <span
                className="inline-flex items-center gap-2 rounded-full border border-line bg-paper-light px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] shadow-sm"
                style={{ color: accentColor }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accentColor }}
                />
                {section.badge}
              </span>
            )}
            <h1 className="mt-7 font-display text-[clamp(3.7rem,8vw,7.25rem)] font-normal leading-[.9] tracking-[-.045em] text-ink">
              {section.headline}
            </h1>
            <p
              className={`mt-7 text-base leading-7 text-ink-soft sm:text-lg sm:leading-8 ${
                isCentered ? "mx-auto max-w-2xl" : "max-w-xl"
              }`}
            >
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
                    className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5 hover:shadow-lg"
                    style={{ backgroundColor: accentColor }}
                  >
                    {section.primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {section.secondaryCtaLabel && section.secondaryCtaHref && (
                  <Link
                    href={section.secondaryCtaHref}
                    className="inline-flex items-center rounded-full border border-line bg-paper-light px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-white"
                  >
                    {section.secondaryCtaLabel}
                  </Link>
                )}
              </div>
            )}
          </div>
          <div
            aria-hidden="true"
            className={`hero-art relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-white/10 p-6 text-white shadow-[0_30px_90px_-40px_rgba(18,40,43,0.65)] sm:aspect-[16/9] sm:p-8 ${
              isCentered ? "mt-14 max-w-5xl" : "mt-2 max-w-3xl lg:mt-0"
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-black/20" />
            <div className="absolute left-6 top-6 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/60 sm:left-8 sm:top-8">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              Northstar / digital systems
            </div>
            <div className="absolute right-8 top-8 hidden font-mono text-[10px] tracking-widest text-white/45 sm:block">
              FIELD NOTE 01—03
            </div>

            <div className="absolute inset-0 grid place-items-center">
              <div className="relative aspect-square w-[58%] max-w-[19rem]">
                <div className="hero-orbit absolute inset-0 rounded-full border border-white/15">
                  <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_24px_rgba(233,157,47,0.8)]" />
                </div>
                <div className="absolute inset-[15%] rounded-full border border-white/20" />
                <div className="absolute inset-[31%] rounded-full border border-white/20" />
                <div className="absolute inset-0 grid place-items-center">
                  <svg
                    viewBox="0 0 120 120"
                    className="h-[42%] w-[42%] drop-shadow-[0_0_24px_rgba(233,157,47,0.45)]"
                  >
                    <path
                      d="M60 2 72 47 118 60 72 73 60 118 48 73 2 60 48 47Z"
                      fill={accentColor}
                    />
                    <circle cx="60" cy="60" r="6" fill="#fbfaf6" />
                  </svg>
                </div>
                <div className="absolute -left-[20%] top-[42%] h-px w-[140%] rotate-[-28deg] bg-gradient-to-r from-transparent via-white/35 to-transparent" />
              </div>
            </div>

            <div className="absolute bottom-6 left-6 flex items-end gap-3 sm:bottom-8 sm:left-8">
              <span className="font-display text-3xl leading-none sm:text-5xl">
                Find true north.
              </span>
              <span className="mb-1 hidden h-px w-12 bg-signal sm:block" />
            </div>
            <div className="absolute bottom-8 right-8 hidden text-right font-mono text-[9px] uppercase leading-5 tracking-[0.16em] text-white/50 sm:block">
              Strategy<br />
              Design<br />
              Engineering
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
