"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqSection as FaqSectionType } from "@/types/cms";

export function FaqSection({ section }: { section: FaqSectionType }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="bg-paper py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl">
            {section.heading}
          </h2>
          {section.subheading && (
            <p className="mt-4 text-base leading-7 text-ink-soft">{section.subheading}</p>
          )}
        </div>

        <div className="mt-10 divide-y divide-line border-y border-line">
          {section.items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="py-5 sm:py-6">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-lg font-medium text-ink"
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-ink-soft transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-soft">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
