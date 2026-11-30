"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { savePageAction, togglePublishAction } from "@/app/actions/admin";
import { SectionEditorForm } from "@/components/admin/SectionEditorForm";
import { SectionRenderer } from "@/components/sections/SectionRenderer";
import { createDefaultSection } from "@/lib/seed-data";
import {
  PAGE_TYPES,
  PAGE_TYPE_LABELS,
  SECTION_TYPES,
  SECTION_TYPE_LABELS,
  type PageRecord,
  type PageType,
  type SectionBlock,
  type SectionType,
} from "@/types/cms";

export function PageBuilderClient({
  initialPage,
  accentColor,
}: {
  initialPage: PageRecord;
  accentColor: string;
}) {
  const [page, setPage] = useState<PageRecord>(initialPage);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [expandedId, setExpandedId] = useState<string | null>(
    initialPage.sections[0]?.id ?? null,
  );
  const [newSectionType, setNewSectionType] = useState<SectionType>("hero");
  const [notice, setNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  const publicHref = page.slug === "home" ? "/" : `/${page.slug}`;

  function handleSave(nextStatus?: "draft" | "published") {
    setNotice("");
    startTransition(async () => {
      const updated = await savePageAction(page.slug, {
        title: page.title,
        pageType: page.pageType,
        seo: page.seo,
        sections: page.sections,
        status: nextStatus ?? page.status,
      });
      setPage(updated);
      setNotice(
        nextStatus === "published"
          ? "Page published live!"
          : "Changes saved.",
      );
    });
  }

  function handleTogglePublish() {
    const next = page.status === "published" ? "draft" : "published";
    setNotice("");
    startTransition(async () => {
      const updated = await togglePublishAction(page.slug, next);
      setPage(updated);
      setNotice(
        next === "published"
          ? "Page is now published for visitors."
          : "Page reverted to Draft.",
      );
    });
  }

  function addSection() {
    const block = createDefaultSection(newSectionType);
    setPage((prev) => ({
      ...prev,
      sections: [...prev.sections, block],
    }));
    setExpandedId(block.id);
  }

  function moveSection(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= page.sections.length) return;
    const next = [...page.sections];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setPage({ ...page, sections: next });
  }

  function updateSection(index: number, updated: SectionBlock) {
    const next = [...page.sections];
    next[index] = updated;
    setPage({ ...page, sections: next });
  }

  function removeSection(index: number) {
    setPage({
      ...page,
      sections: page.sections.filter((_, i) => i !== index),
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-950">{page.title}</h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  page.status === "published"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {page.status === "published" ? "Published" : "Draft"}
              </span>
            </div>
            <p className="text-xs text-slate-500">Route: {publicHref}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                mode === "edit"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Builder
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                mode === "preview"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Live Preview
            </button>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSave()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              page.status === "published"
                ? handleTogglePublish()
                : handleSave("published")
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Globe className="h-3.5 w-3.5" />
            {page.status === "published" ? "Unpublish" : "Publish Live"}
          </button>

          {page.status === "published" && (
            <Link
              href={publicHref}
              target="_blank"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              View
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {mode === "preview" ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500">
            Previewing {publicHref} ({page.sections.filter((s) => s.visible).length} visible sections)
          </div>
          <SectionRenderer sections={page.sections} accentColor={accentColor} />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Page Metadata & SEO */}
          <div className="space-y-6">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Page Details
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-500">
                  Title
                </label>
                <input
                  value={page.title}
                  onChange={(e) => setPage({ ...page, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500">
                  Page Type
                </label>
                <select
                  value={page.pageType}
                  onChange={(e) =>
                    setPage({ ...page, pageType: e.target.value as PageType })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {PAGE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {PAGE_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500">
                  SEO Meta Title
                </label>
                <input
                  value={page.seo.metaTitle}
                  onChange={(e) =>
                    setPage({
                      ...page,
                      seo: { ...page.seo, metaTitle: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500">
                  SEO Meta Description
                </label>
                <textarea
                  rows={3}
                  value={page.seo.metaDescription}
                  onChange={(e) =>
                    setPage({
                      ...page,
                      seo: { ...page.seo, metaDescription: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Add Section Picker */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Add Dynamic Section
              </h2>
              <select
                value={newSectionType}
                onChange={(e) =>
                  setNewSectionType(e.target.value as SectionType)
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {SECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {SECTION_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Add Section to Page
              </button>
            </div>
          </div>

          {/* Right: Section Stack */}
          <div className="space-y-4 lg:col-span-2">
            {page.sections.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                This page has no sections yet. Add a dynamic section from the left panel.
              </div>
            ) : (
              page.sections.map((section, idx) => {
                const isExpanded = expandedId === section.id;
                return (
                  <div
                    key={section.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2 bg-slate-50/80 px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : section.id)
                        }
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          {SECTION_TYPE_LABELS[section.type]}
                        </span>
                        {!section.visible && (
                          <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            Hidden
                          </span>
                        )}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === page.sections.length - 1}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(idx, {
                              ...section,
                              visible: !section.visible,
                            })
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                          title={section.visible ? "Hide section" : "Show section"}
                        >
                          {section.visible ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSection(idx)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Delete section"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-slate-100 p-5">
                        <SectionEditorForm
                          section={section}
                          onChange={(updated) => updateSection(idx, updated)}
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
