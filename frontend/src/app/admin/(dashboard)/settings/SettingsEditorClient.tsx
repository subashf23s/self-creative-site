"use client";

import { useState, useTransition } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { saveSettingsAction } from "@/app/actions/admin";
import type { PageRecord, SiteSettings } from "@/types/cms";

export function SettingsEditorClient({
  initialSettings,
  pages,
}: {
  initialSettings: SiteSettings;
  pages: PageRecord[];
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [savedMsg, setSavedMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    startTransition(async () => {
      const updated = await saveSettingsAction(settings);
      setSettings(updated);
      setSavedMsg("Header, navigation, and footer settings saved.");
    });
  }

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-soft">
            Workspace / Identity
          </p>
          <h1 className="font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl">
            Header, Navigation & Footer
          </h1>
          <p className="mt-3 text-sm text-ink-soft">
            Configure global branding, navigation menus, and footer links across all pages.
          </p>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-full bg-night px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-ink disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {isPending ? "Saving..." : "Save Global Settings"}
        </button>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {savedMsg}
        </div>
      )}

      {/* Brand */}
      <section className="space-y-4 rounded-[1.4rem] border border-line bg-paper-light p-5 sm:p-7">
        <h2 className="font-display text-3xl text-ink">Brand identity</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Brand Name
            </label>
            <input
              value={settings.brandName}
              onChange={(e) =>
                setSettings({ ...settings, brandName: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Accent Color
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={settings.accentColor}
                onChange={(e) =>
                  setSettings({ ...settings, accentColor: e.target.value })
                }
                className="h-9 w-12 cursor-pointer rounded-lg border border-slate-300"
              />
              <input
                value={settings.accentColor}
                onChange={(e) =>
                  setSettings({ ...settings, accentColor: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Header Navigation */}
      <section className="space-y-4 rounded-[1.4rem] border border-line bg-paper-light p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl text-ink">
            Header Navigation Links
          </h2>
          <button
            type="button"
            onClick={() =>
              setSettings({
                ...settings,
                navLinks: [
                  ...settings.navLinks,
                  { label: "New Link", href: "/" },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Nav Link
          </button>
        </div>

        <div className="space-y-3">
          {settings.navLinks.map((link, idx) => (
            <div key={idx} className="grid gap-3 sm:grid-cols-12">
              <input
                value={link.label}
                onChange={(e) => {
                  const next = [...settings.navLinks];
                  next[idx] = { ...link, label: e.target.value };
                  setSettings({ ...settings, navLinks: next });
                }}
                placeholder="Label"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-5"
              />
              <input
                value={link.href}
                onChange={(e) => {
                  const next = [...settings.navLinks];
                  next[idx] = { ...link, href: e.target.value };
                  setSettings({ ...settings, navLinks: next });
                }}
                placeholder="/path"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-6"
              />
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    navLinks: settings.navLinks.filter((_, i) => i !== idx),
                  })
                }
                className="inline-flex items-center justify-center rounded-xl border border-line p-2 text-ink-soft hover:bg-red-50 hover:text-red-700 sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {pages.length > 0 && (
          <div className="pt-2">
            <p className="text-xs text-ink-soft">Quick-add existing page:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {pages.map((p) => {
                const href = p.slug === "home" ? "/" : `/${p.slug}`;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        navLinks: [
                          ...settings.navLinks,
                          { label: p.title, href },
                        ],
                      })
                    }
                    className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink hover:bg-line"
                  >
                    + {p.title} ({href})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Header CTA Label
            </label>
            <input
              value={settings.headerCtaLabel}
              onChange={(e) =>
                setSettings({ ...settings, headerCtaLabel: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Header CTA Link
            </label>
            <input
              value={settings.headerCtaHref}
              onChange={(e) =>
                setSettings({ ...settings, headerCtaHref: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <section className="space-y-4 rounded-[1.4rem] border border-line bg-paper-light p-5 sm:p-7">
        <h2 className="font-display text-3xl text-ink">Footer settings</h2>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Footer Description
          </label>
          <textarea
            rows={2}
            value={settings.footerDescription}
            onChange={(e) =>
              setSettings({ ...settings, footerDescription: e.target.value })
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Copyright Text
          </label>
          <input
            value={settings.copyrightText}
            onChange={(e) =>
              setSettings({ ...settings, copyrightText: e.target.value })
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
      </section>
    </form>
  );
}
