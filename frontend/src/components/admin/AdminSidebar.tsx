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
    <aside className="flex w-full flex-col justify-between border-b border-slate-200 bg-slate-950 text-slate-200 lg:min-h-screen lg:w-64 lg:border-r lg:border-b-0">
      <div>
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
          <div>
            <div className="text-sm font-bold text-white">CMS Admin</div>
            <div className="text-xs text-slate-400">{email}</div>
          </div>
          <Link
            href="/"
            target="_blank"
            title="View live website"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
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
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4">
        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
