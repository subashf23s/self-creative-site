"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqSection as FaqSectionType } from "@/types/cms";

export function FaqSection({ section }: { section: FaqSectionType }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {section.heading}
          </h2>
          {section.subheading && (
            <p className="mt-3 text-base text-slate-600">{section.subheading}</p>
          )}
        </div>

        <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {section.items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="p-6">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-base font-semibold text-slate-950"
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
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
