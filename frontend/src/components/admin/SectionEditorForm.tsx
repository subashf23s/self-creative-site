"use client";

import { Plus, Trash2 } from "lucide-react";
import type { SectionBlock } from "@/types/cms";

function Field({
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />
      )}
    </div>
  );
}

export function SectionEditorForm({
  section,
  onChange,
}: {
  section: SectionBlock;
  onChange: (updated: SectionBlock) => void;
}) {
  switch (section.type) {
    case "hero":
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Badge"
              value={section.badge ?? ""}
              onChange={(badge) => onChange({ ...section, badge })}
            />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Alignment
              </label>
              <select
                value={section.alignment ?? "center"}
                onChange={(e) =>
                  onChange({
                    ...section,
                    alignment: e.target.value as "center" | "left",
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="center">Centered</option>
                <option value="left">Left Aligned</option>
              </select>
            </div>
          </div>
          <Field
            label="Headline"
            value={section.headline}
            onChange={(headline) => onChange({ ...section, headline })}
          />
          <Field
            label="Subheadline"
            value={section.subheadline}
            multiline
            onChange={(subheadline) => onChange({ ...section, subheadline })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Primary CTA Label"
              value={section.primaryCtaLabel ?? ""}
              onChange={(primaryCtaLabel) =>
                onChange({ ...section, primaryCtaLabel })
              }
            />
            <Field
              label="Primary CTA Link"
              value={section.primaryCtaHref ?? ""}
              onChange={(primaryCtaHref) =>
                onChange({ ...section, primaryCtaHref })
              }
            />
            <Field
              label="Secondary CTA Label"
              value={section.secondaryCtaLabel ?? ""}
              onChange={(secondaryCtaLabel) =>
                onChange({ ...section, secondaryCtaLabel })
              }
            />
            <Field
              label="Secondary CTA Link"
              value={section.secondaryCtaHref ?? ""}
              onChange={(secondaryCtaHref) =>
                onChange({ ...section, secondaryCtaHref })
              }
            />
          </div>
        </div>
      );

    case "features":
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Eyebrow"
              value={section.eyebrow ?? ""}
              onChange={(eyebrow) => onChange({ ...section, eyebrow })}
            />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Columns
              </label>
              <select
                value={section.columns ?? 3}
                onChange={(e) =>
                  onChange({
                    ...section,
                    columns: Number(e.target.value) as 2 | 3 | 4,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
              </select>
            </div>
          </div>
          <Field
            label="Heading"
            value={section.heading}
            onChange={(heading) => onChange({ ...section, heading })}
          />
          <Field
            label="Subheading"
            value={section.subheading ?? ""}
            onChange={(subheading) => onChange({ ...section, subheading })}
          />
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Feature Blocks ({section.items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    items: [
                      ...section.items,
                      {
                        title: "New Feature",
                        description: "Describe the value proposition.",
                        icon: "Sparkles",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Feature
              </button>
            </div>
            {section.items.map((item, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={item.title}
                    onChange={(e) => {
                      const next = [...section.items];
                      next[idx] = { ...item, title: e.target.value };
                      onChange({ ...section, items: next });
                    }}
                    placeholder="Title"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...section,
                        items: section.items.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => {
                    const next = [...section.items];
                    next[idx] = { ...item, description: e.target.value };
                    onChange({ ...section, items: next });
                  }}
                  placeholder="Description"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>
        </div>
      );

    case "social_proof":
      return (
        <div className="space-y-4">
          <Field
            label="Heading"
            value={section.heading}
            onChange={(heading) => onChange({ ...section, heading })}
          />
          <Field
            label="Client Logos (comma-separated)"
            value={section.logos.join(", ")}
            onChange={(val) =>
              onChange({
                ...section,
                logos: val
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Testimonials ({section.testimonials.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    testimonials: [
                      ...section.testimonials,
                      {
                        quote: "Great experience working with this team.",
                        author: "Sam Taylor",
                        role: "CEO",
                        company: "Client Co",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Testimonial
              </button>
            </div>
            {section.testimonials.map((t, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <textarea
                    rows={2}
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...section.testimonials];
                      next[idx] = { ...t, quote: e.target.value };
                      onChange({ ...section, testimonials: next });
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...section,
                        testimonials: section.testimonials.filter(
                          (_, i) => i !== idx,
                        ),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    value={t.author}
                    onChange={(e) => {
                      const next = [...section.testimonials];
                      next[idx] = { ...t, author: e.target.value };
                      onChange({ ...section, testimonials: next });
                    }}
                    placeholder="Author"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={t.role}
                    onChange={(e) => {
                      const next = [...section.testimonials];
                      next[idx] = { ...t, role: e.target.value };
                      onChange({ ...section, testimonials: next });
                    }}
                    placeholder="Role"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={t.company}
                    onChange={(e) => {
                      const next = [...section.testimonials];
                      next[idx] = { ...t, company: e.target.value };
                      onChange({ ...section, testimonials: next });
                    }}
                    placeholder="Company"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "cta_banner":
      return (
        <div className="space-y-4">
          <Field
            label="Heading"
            value={section.heading}
            onChange={(heading) => onChange({ ...section, heading })}
          />
          <Field
            label="Subheading"
            value={section.subheading}
            multiline
            onChange={(subheading) => onChange({ ...section, subheading })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Primary CTA Label"
              value={section.primaryCtaLabel}
              onChange={(primaryCtaLabel) =>
                onChange({ ...section, primaryCtaLabel })
              }
            />
            <Field
              label="Primary CTA Link"
              value={section.primaryCtaHref}
              onChange={(primaryCtaHref) =>
                onChange({ ...section, primaryCtaHref })
              }
            />
          </div>
        </div>
      );

    case "content_split":
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Eyebrow"
              value={section.eyebrow ?? ""}
              onChange={(eyebrow) => onChange({ ...section, eyebrow })}
            />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Visual Position
              </label>
              <select
                value={section.imagePosition ?? "right"}
                onChange={(e) =>
                  onChange({
                    ...section,
                    imagePosition: e.target.value as "left" | "right",
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="right">Right</option>
                <option value="left">Left</option>
              </select>
            </div>
          </div>
          <Field
            label="Heading"
            value={section.heading}
            onChange={(heading) => onChange({ ...section, heading })}
          />
          <Field
            label="Body Copy"
            value={section.body}
            multiline
            onChange={(body) => onChange({ ...section, body })}
          />
          <Field
            label="Visual Card Label"
            value={section.imageLabel ?? ""}
            onChange={(imageLabel) => onChange({ ...section, imageLabel })}
          />
        </div>
      );

    case "blog_grid":
      return (
        <div className="space-y-4">
          <Field
            label="Heading"
            value={section.heading}
            onChange={(heading) => onChange({ ...section, heading })}
          />
          <Field
            label="Subheading"
            value={section.subheading ?? ""}
            onChange={(subheading) => onChange({ ...section, subheading })}
          />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Articles ({section.posts.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    posts: [
                      ...section.posts,
                      {
                        slug: `post-${Date.now()}`,
                        title: "New Article Title",
                        excerpt: "Short summary of the article.",
                        category: "News",
                        date: "Nov 30, 2026",
                        readTime: "4 min read",
                        author: "Editorial Team",
                        content: "Full article body...",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Article
              </button>
            </div>
            {section.posts.map((post, idx) => (
              <div
                key={post.slug}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={post.title}
                    onChange={(e) => {
                      const next = [...section.posts];
                      next[idx] = { ...post, title: e.target.value };
                      onChange({ ...section, posts: next });
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...section,
                        posts: section.posts.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={post.excerpt}
                  onChange={(e) => {
                    const next = [...section.posts];
                    next[idx] = { ...post, excerpt: e.target.value };
                    onChange({ ...section, posts: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      );

    case "contact_form":
      return (
        <div className="space-y-4">
          <Field
            label="Heading"
            value={section.heading}
            onChange={(heading) => onChange({ ...section, heading })}
          />
          <Field
            label="Subheading"
            value={section.subheading}
            multiline
            onChange={(subheading) => onChange({ ...section, subheading })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Email"
              value={section.email}
              onChange={(email) => onChange({ ...section, email })}
            />
            <Field
              label="Phone"
              value={section.phone}
              onChange={(phone) => onChange({ ...section, phone })}
            />
            <Field
              label="Address"
              value={section.address}
              onChange={(address) => onChange({ ...section, address })}
            />
            <Field
              label="Business Hours"
              value={section.hours}
              onChange={(hours) => onChange({ ...section, hours })}
            />
          </div>
        </div>
      );

    case "faq":
      return (
        <div className="space-y-4">
          <Field
            label="Heading"
            value={section.heading}
            onChange={(heading) => onChange({ ...section, heading })}
          />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Questions ({section.items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    items: [
                      ...section.items,
                      { question: "New question?", answer: "Answer here." },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add FAQ
              </button>
            </div>
            {section.items.map((item, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={item.question}
                    onChange={(e) => {
                      const next = [...section.items];
                      next[idx] = { ...item, question: e.target.value };
                      onChange({ ...section, items: next });
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...section,
                        items: section.items.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={item.answer}
                  onChange={(e) => {
                    const next = [...section.items];
                    next[idx] = { ...item, answer: e.target.value };
                    onChange({ ...section, items: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      );

    case "rich_text":
      return (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Heading"
              value={section.heading ?? ""}
              onChange={(heading) => onChange({ ...section, heading })}
            />
            <Field
              label="Last Updated"
              value={section.lastUpdated ?? ""}
              onChange={(lastUpdated) => onChange({ ...section, lastUpdated })}
            />
          </div>
          <Field
            label="Content"
            value={section.body}
            multiline
            onChange={(body) => onChange({ ...section, body })}
          />
        </div>
      );
  }
}
