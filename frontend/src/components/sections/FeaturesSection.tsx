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
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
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
          {section.subheading && (
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {section.subheading}
            </p>
          )}
        </div>

        <div className={`mt-12 grid gap-6 ${gridCols}`}>
          {section.items.map((item, idx) => {
            const IconComp = (item.icon && ICONS[item.icon]) || Sparkles;
            return (
              <div
                key={`${item.title}-${idx}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${accentColor}15`,
                      color: accentColor,
                    }}
                  >
                    <IconComp className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
                {item.href && (
                  <Link
                    href={item.href}
                    className="mt-5 inline-flex items-center gap-1 text-sm font-semibold"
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
