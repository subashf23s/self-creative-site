"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Lock } from "lucide-react";
import type { SiteSettings } from "@/types/cms";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper-light/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 text-base font-semibold tracking-tight text-ink"
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-[13px] text-sm font-bold text-white shadow-sm"
            style={{ backgroundColor: settings.accentColor || "#2563eb" }}
          >
            {settings.brandName.slice(0, 1).toUpperCase()}
          </span>
          <span>
            {settings.brandName}
            <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.2em] text-ink-soft">
              Digital studio
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {settings.navLinks.map((link) => (
            <Link
              key={`${link.href}-${link.label}`}
              href={link.href}
              className="text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <Lock className="h-3.5 w-3.5" />
            Admin
          </Link>
          {settings.headerCtaLabel && (
            <Link
              href={settings.headerCtaHref || "/contact"}
              className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
              style={{ backgroundColor: settings.accentColor || "#2563eb" }}
            >
              {settings.headerCtaLabel}
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl p-2.5 text-ink hover:bg-surface-muted md:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-paper-light px-4 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            {settings.navLinks.map((link) => (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-surface-muted hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft"
              >
                <Lock className="h-4 w-4" />
                Admin Dashboard
              </Link>
              {settings.headerCtaLabel && (
                <Link
                  href={settings.headerCtaHref || "/contact"}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full px-4 py-2.5 text-sm font-semibold text-white"
                  style={{ backgroundColor: settings.accentColor || "#2563eb" }}
                >
                  {settings.headerCtaLabel}
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
