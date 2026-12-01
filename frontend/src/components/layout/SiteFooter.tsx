import Link from "next/link";
import { cacheLife } from "next/cache";
import type { SiteSettings } from "@/types/cms";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function SiteFooter({ settings }: { settings: SiteSettings }) {
  const currentYear = await getCurrentYear();

  return (
    <footer className="border-t border-white/10 bg-night text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-bold text-white"
            >
              <span
                className="flex h-10 w-10 items-center justify-center rounded-[13px] text-sm font-bold text-night"
                style={{ backgroundColor: settings.accentColor || "#2563eb" }}
              >
                {settings.brandName.slice(0, 1).toUpperCase()}
              </span>
              <span>
                {settings.brandName}
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Digital studio
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              {settings.footerDescription}
            </p>
          </div>

          {settings.footerColumns.map((col) => (
            <div key={col.title}>
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/90">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={`${link.href}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            © {currentYear} {settings.copyrightText}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {settings.legalLinks.map((link) => (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                className="text-xs text-slate-400 transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
