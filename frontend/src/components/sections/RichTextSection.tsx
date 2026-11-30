import type { RichTextSection as RichTextSectionType } from "@/types/cms";

export function RichTextSection({ section }: { section: RichTextSectionType }) {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {section.heading && (
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {section.heading}
          </h2>
        )}
        {section.lastUpdated && (
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            Last updated: {section.lastUpdated}
          </p>
        )}
        <div className="mt-6 space-y-5 whitespace-pre-line text-base leading-relaxed text-slate-700">
          {section.body}
        </div>
      </div>
    </section>
  );
}
