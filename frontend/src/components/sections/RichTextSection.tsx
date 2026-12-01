import type { RichTextSection as RichTextSectionType } from "@/types/cms";

export function RichTextSection({ section }: { section: RichTextSectionType }) {
  return (
    <section className="bg-paper-light py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {section.heading && (
          <h2 className="font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl">
            {section.heading}
          </h2>
        )}
        {section.lastUpdated && (
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
            Last updated: {section.lastUpdated}
          </p>
        )}
        <div className="mt-7 space-y-5 whitespace-pre-line text-base leading-8 text-ink-soft">
          {section.body}
        </div>
      </div>
    </section>
  );
}
