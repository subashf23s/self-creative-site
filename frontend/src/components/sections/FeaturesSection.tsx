import Link from "next/link";
import {
  Cloud,
  Gauge,
  Layers,
  LayoutGrid,
  Palette,
  ShieldCheck,
  Sparkles,
  Zap,
  ArrowUpRight,
} from "lucide-react";
import type { FeaturesSection as FeaturesSectionType } from "@/types/cms";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Layers,
  Zap,
  ShieldCheck,
  LayoutGrid,
  Cloud,
  Palette,
  Gauge,
  Sparkles,
};

export function FeaturesSection({
  section,
  accentColor,
}: {
  section: FeaturesSectionType;
  accentColor: string;
}) {
  const gridCols =
    section.columns === 2
      ? "md:grid-cols-2"
      : section.columns === 4
        ? "md:grid-cols-2 lg:grid-cols-4"
        : "md:grid-cols-3";

  return (
    <section className="bg-paper-light py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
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
          {section.subheading && (
            <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">
              {section.subheading}
            </p>
          )}
        </div>

        <div className={`mt-12 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line ${gridCols}`}>
          {section.items.map((item, idx) => {
            const IconComp = (item.icon && ICONS[item.icon]) || Sparkles;
            return (
              <div
                key={`${item.title}-${idx}`}
                className="group flex min-h-64 flex-col justify-between bg-paper-light p-6 transition-colors hover:bg-white sm:p-8"
              >
                <div className="flex items-start justify-between gap-5">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-ink-soft/60">
                    0{idx + 1}
                  </span>
                  <div
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: `${accentColor}15`,
                      color: accentColor,
                    }}
                  >
                    <IconComp className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-10">
                  <h3 className="mt-5 text-lg font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-ink-soft">
                    {item.description}
                  </p>
                </div>
                {item.href && (
                  <Link
                    href={item.href}
                    className="mt-7 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-all group-hover:gap-2.5"
                    style={{ color: accentColor }}
                  >
                    Learn more
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
