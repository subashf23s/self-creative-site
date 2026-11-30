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
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {section.heading}
          </h2>
          {section.subheading && (
            <p className="mt-3 text-base text-slate-600">{section.subheading}</p>
          )}
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {section.posts.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <span
                  className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: `${accentColor}15`,
                    color: accentColor,
                  }}
                >
                  {post.category}
                </span>
                <h3 className="mt-4 text-xl font-bold leading-snug text-slate-950">
                  {post.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {post.excerpt}
                </p>
              </div>
              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{post.date}</span>
                  <span>{post.readTime}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePost(post)}
                  className="mt-4 text-sm font-semibold hover:underline"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: `${accentColor}15`,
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
              className="mt-4 text-2xl font-bold text-slate-950"
            >
              {activePost.title}
            </h3>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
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
            <div className="mt-6 space-y-4 whitespace-pre-line text-base leading-relaxed text-slate-700">
              {activePost.content}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
