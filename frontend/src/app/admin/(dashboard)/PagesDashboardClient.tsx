"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  createPageAction,
  deletePageAction,
  togglePublishAction,
} from "@/app/actions/admin";
import {
  PAGE_TYPES,
  PAGE_TYPE_LABELS,
  type PageRecord,
  type PageType,
} from "@/types/cms";

export function PagesDashboardClient({
  initialPages,
}: {
  initialPages: PageRecord[];
}) {
  const router = useRouter();
  const [pages, setPages] = useState<PageRecord[]>(initialPages);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [pageType, setPageType] = useState<PageType>("landing");
  const [useStarter, setUseStarter] = useState(true);
  const [publishNow, setPublishNow] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = pages.filter((p) => {
    if (filterType !== "all" && p.pageType !== filterType) return false;
    if (filterStatus !== "all" && p.status !== filterStatus) return false;
    return true;
  });

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slug || slug === slugify(title)) {
      setSlug(slugify(val));
    }
  }

  function slugify(val: string) {
    return val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      try {
        const created = await createPageAction({
          title,
          slug,
          pageType,
          useStarterSections: useStarter,
          publishImmediately: publishNow,
        });
        setPages((prev) => [created, ...prev]);
        setShowCreate(false);
        setTitle("");
        setSlug("");
        router.push(`/admin/pages/${encodeURIComponent(created.slug)}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create page");
      }
    });
  }

  function handleTogglePublish(page: PageRecord) {
    const nextStatus = page.status === "published" ? "draft" : "published";
    startTransition(async () => {
      const updated = await togglePublishAction(page.slug, nextStatus);
      setPages((prev) =>
        prev.map((p) => (p.slug === page.slug ? updated : p)),
      );
    });
  }

  function handleDelete(page: PageRecord) {
    if (page.slug === "home") return;
    startTransition(async () => {
      await deletePageAction(page.slug);
      setPages((prev) => prev.filter((p) => p.slug !== page.slug));
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-soft">
            Workspace / Content
          </p>
          <h1 className="font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl">
            Website pages
          </h1>
          <p className="mt-3 text-sm text-ink-soft">
            Create dynamic pages, customize sections, and publish live for visitors.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-full bg-night px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-ink"
        >
          <Plus className="h-4 w-4" />
          New Page
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-[1.4rem] border border-line bg-paper-light p-4">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          aria-label="Filter by page type"
          className="px-3.5 py-2.5 text-sm"
        >
          <option value="all">All Page Types</option>
          {PAGE_TYPES.map((t) => (
            <option key={t} value={t}>
              {PAGE_TYPE_LABELS[t]}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          aria-label="Filter by status"
          className="px-3.5 py-2.5 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

        <span className="ml-auto text-xs font-medium text-ink-soft">
          {filtered.length} page{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="overflow-hidden rounded-[1.4rem] border border-line bg-paper-light">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-paper text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              <tr>
                <th className="px-6 py-3.5">Page</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Sections</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((page) => {
                const publicHref = page.slug === "home" ? "/" : `/${page.slug}`;
                return (
                  <tr key={page.slug} className="transition-colors hover:bg-paper/75">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-ink">
                        {page.title}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-ink-soft">
                        {publicHref}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                        {PAGE_TYPE_LABELS[page.pageType]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-ink-soft">
                      {page.sections.length} section
                      {page.sections.length === 1 ? "" : "s"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          page.status === "published"
                            ?                             "bg-emerald-50 text-emerald-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {page.status === "published" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/pages/${encodeURIComponent(page.slug)}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[10px] font-semibold text-ink transition-colors hover:bg-paper"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit Builder
                        </Link>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleTogglePublish(page)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[10px] font-semibold text-ink transition-colors hover:bg-paper"
                        >
                          {page.status === "published" ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              Unpublish
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              Publish
                            </>
                          )}
                        </button>
                        {page.status === "published" && (
                          <Link
                            href={publicHref}
                            target="_blank"
                            className="rounded-full p-1.5 text-ink-soft/60 hover:bg-surface-muted hover:text-ink"
                            title="View live page"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        )}
                        {page.slug !== "home" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDelete(page)}
                            className="rounded-full p-1.5 text-ink-soft/60 hover:bg-red-50 hover:text-red-700"
                            title="Delete page"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-[1.75rem] border border-line bg-paper-light p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl text-ink">
                Create New Page
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-full p-1.5 text-ink-soft hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label                 className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                  Page Title
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Q4 Product Launch"
                  className="mt-2 w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label                 className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                  URL Slug
                </label>
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-line bg-paper-light px-3.5 py-2.5 text-sm">
                  <span className="font-mono text-ink-soft">/</span>
                  <input
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="q4-launch"
                    className="input-unstyled w-full px-0 py-0 text-sm"
                  />
                </div>
              </div>

              <div>
                <label                 className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                  Page Type
                </label>
                <select
                  value={pageType}
                  onChange={(e) => setPageType(e.target.value as PageType)}
                  className="mt-2 w-full px-3.5 py-2.5 text-sm"
                >
                  {PAGE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {PAGE_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center gap-2.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={useStarter}
                    onChange={(e) => setUseStarter(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Populate with recommended starter sections
                </label>
                <label className="flex items-center gap-2.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={publishNow}
                    onChange={(e) => setPublishNow(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Publish immediately (otherwise save as Draft)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-full bg-night px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink disabled:opacity-60"
                >
                  {isPending ? "Creating..." : "Create & Open Builder"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
