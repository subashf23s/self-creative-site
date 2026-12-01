"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { loginAdminAction } from "@/app/actions/admin";

export default function AdminLoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    undefined,
  );

  return (
    <main className="grid min-h-screen bg-paper-light lg:grid-cols-[1.05fr_.95fr]">
      <aside className="relative hidden min-h-[34rem] overflow-hidden bg-night p-10 text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div className="pointer-events-none absolute -right-36 -top-32 h-[32rem] w-[32rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-20 -top-16 h-[24rem] w-[24rem] rounded-full border border-white/10" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-signal font-display text-2xl text-night">
            N
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Northstar
            <span className="mt-0.5 block text-[9px] uppercase tracking-[0.2em] text-white/45">
              Studio CMS
            </span>
          </span>
        </div>

        <div className="relative max-w-xl">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">
            Your digital field guide
          </p>
          <h2 className="font-display text-6xl leading-[.92] tracking-tight sm:text-7xl">
            Shape what comes next.
          </h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/60">
            One calm workspace for every page, story, and launch your team puts into the world.
          </p>
        </div>

        <div className="relative flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-white/40">
          <span className="h-px w-12 bg-signal" />
          Strategy · Design · Engineering
        </div>
      </aside>

      <section
        aria-labelledby="admin-login-title"
        className="flex min-h-screen items-center justify-center px-4 py-12 sm:px-8"
      >
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-signal font-display text-2xl text-night">
              N
            </span>
            <span className="text-sm font-semibold text-ink">
              Northstar
              <span className="mt-0.5 block text-[9px] uppercase tracking-[0.2em] text-ink-soft">
                Studio CMS
              </span>
            </span>
          </div>

          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-ink">
            <Lock className="h-5 w-5" />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-soft">
            Workspace access
          </p>
          <h1
            id="admin-login-title"
            className="mt-3 font-display text-5xl leading-none tracking-tight text-ink"
          >
            Welcome back.
          </h1>
          <p className="mt-4 text-sm leading-6 text-ink-soft">
            Sign in to manage pages, publishing, and your site’s global details.
          </p>

          <form action={formAction} className="mt-8 space-y-5">
            {state?.error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {state.error}
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-soft"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                defaultValue="admin@example.com"
                className="mt-2 w-full px-4 py-3 text-sm"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-soft"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                defaultValue="Admin123!"
                className="mt-2 w-full px-4 py-3 text-sm"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-night px-5 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-ink disabled:opacity-60"
            >
              <Lock className="h-4 w-4 text-signal" />
              {isPending ? "Signing in..." : "Sign in to workspace"}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-line bg-paper px-4 py-3.5 text-xs leading-5 text-ink-soft">
            <span className="font-semibold text-ink">Demo · local mode</span>
            <span className="mt-1 block">
              <code>admin@example.com</code> / <code>Admin123!</code>
            </span>
          </div>

          <div className="mt-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to public website
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
