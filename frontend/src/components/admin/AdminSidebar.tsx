"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Inbox,
  LogOut,
  Settings,
} from "lucide-react";
import { logoutAdminAction } from "@/app/actions/admin";

const NAV_ITEMS = [
  { href: "/admin", label: "Pages & Builder", icon: FileText },
  { href: "/admin/settings", label: "Header & Footer", icon: Settings },
  { href: "/admin/submissions", label: "Contact Inbox", icon: Inbox },
];

export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col justify-between border-b border-white/10 bg-night text-white lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0 lg:border-r lg:border-b-0">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-signal font-display text-xl text-night">
                N
              </span>
              <span className="text-sm font-semibold tracking-tight text-white">
                Northstar
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">
                  Studio CMS
                </span>
              </span>
            </div>
            <div className="mt-3 truncate text-[11px] text-white/45">{email}</div>
          </div>
          <Link
            href="/"
            target="_blank"
            title="View live website"
            className="rounded-xl border border-white/10 p-2 text-white/55 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        <p className="px-5 pt-6 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/35">
          Workspace
        </p>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin" || pathname.startsWith("/admin/pages")
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "border border-white/10 bg-white/10 text-white shadow-sm"
                    : "border border-transparent text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-signal" : ""}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-3 sm:p-4">
        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/55 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
