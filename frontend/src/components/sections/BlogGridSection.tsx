"use client";

import { useState } from "react";
import { Calendar, Clock, User, X } from "lucide-react";
import type { BlogGridSection as BlogGridSectionType, BlogPostItem } from "@/types/cms";

export function BlogGridSection({
  section,
  accentColor,
}: {
  section: BlogGridSectionType;
  accentColor: string;
}) {
  const [activePost, setActivePost] = useState<BlogPostItem | null>(null);

  return (
    <section className="bg-paper-light py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl">
            {section.heading}
          </h2>
          {section.subheading && (
            <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">{section.subheading}</p>
          )}
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {section.posts.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col justify-between rounded-[1.5rem] border border-line bg-paper p-6 transition-transform hover:-translate-y-1 sm:p-7"
            >
              <div>
                <span
                  className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.2em]"
                  style={{
                    color: accentColor,
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
                  {post.category}
                </span>
                <h3 className="mt-6 font-display text-3xl leading-tight text-ink">
                  {post.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-ink-soft">
                  {post.excerpt}
                </p>
              </div>
              <div className="mt-7 border-t border-line pt-4">
                <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wide text-ink-soft">
                  <span>{post.date}</span>
                  <span>{post.readTime}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePost(post)}
                  className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:text-ink"
                  style={{ color: accentColor }}
                >
                  Read article →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/80 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] bg-paper-light p-7 shadow-2xl sm:p-10">
            <div className="flex items-start justify-between gap-4">
              <span
                className="text-[9px] font-semibold uppercase tracking-[0.2em]"
                style={{
                  color: accentColor,
                }}
              >
                {activePost.category}
              </span>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close article"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3
              id="blog-modal-title"
              className="mt-5 font-display text-4xl leading-tight text-ink"
            >
              {activePost.title}
            </h3>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5" />
                {activePost.author}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {activePost.date}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {activePost.readTime}
              </span>
            </div>
            <div className="mt-7 space-y-4 whitespace-pre-line text-base leading-7 text-ink-soft">
              {activePost.content}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
