---
name: nextjs-16-cache-components
description: Build, scaffold, review or fix Next.js 16+ App Router apps that use Cache Components (`cacheComponents`, `use cache`, `cacheLife`, `cacheTag`, `updateTag`, Partial Prerendering), Tailwind CSS v4, cookie-session auth, SEO metadata, Core Web Vitals, accessibility and resilient loading/error states. Use this whenever the user mentions Next.js 15/16, app router, `use cache`, proxy.ts, Server Actions, next/image, next/font, generateMetadata, sitemap, JSON-LD, LCP/INP/CLS, Suspense streaming, login/session cookies, or asks to make a Next.js page fast, accessible, indexable or production-ready, even if they never say "cache components".
---

# Next.js 16 with Cache Components

Cache Components flips the Next.js mental model: **everything is dynamic by default, and you opt in to caching with `use cache`.** Each page becomes a *static shell* (served instantly from the CDN) with dynamic holes that stream in. Getting this right gives good LCP and SEO for free. Getting it wrong shows up as the build error `Uncached data was accessed outside of <Suspense>`, so most of this skill is about placing the boundaries correctly.

## First: check the installed version

APIs in this area moved between 15 and 16.x. Before writing code in an existing project, read `package.json` for the `next` version and, if present, skim `node_modules/next/dist/docs/` for the pages on `use-cache`, `error.js` and `proxy`. Where the docs disagree with this skill (for example the `retry` vs `reset` prop in `error.tsx`), the installed docs win, and say so.

## Workflow

1. **Classify each piece of UI** with the table below. This one decision drives everything else.
2. **New project:** `python3 scripts/scaffold.py <dir> --name "App Name"` copies `assets/starter/` (a working app: auth, notes, blog, SEO, vitals, errors). Then run `pnpm install && pnpm typecheck && pnpm build`.
3. **Existing project:** apply the patterns from the relevant reference file; don't paste the starter over it.
4. **Verify:** `python3 scripts/check_nextjs.py <project>` (static convention checker), then `pnpm typecheck` and `pnpm build`. A passing `next build` is the real test for caching boundaries. If you cannot run it (no network), say so plainly rather than claiming it works.

## The core decision: where does each piece of data live?

| Data | Example | Pattern |
|---|---|---|
| Same for everyone, changes rarely | blog post, product, nav | `"use cache"` + `cacheLife` + `cacheTag`; lands in the static shell |
| Same for everyone, intentionally stable | copyright year, build annotation | Async `"use cache"` function + an appropriate `cacheLife` |
| Must use the current time for this request | session expiry check, request timestamp | Put the server component under `<Suspense>` and call `await connection()` before the time read; never share-cache user/session validity |
| Depends on the cookie / session | current user, cart | Read in `<Suspense>`; wrap with `"use cache: private"` only if worth caching per browser |
| Depends on `params` | `/blog/[slug]` | With `partialPrefetching: true`, pass the Promise to a child under `<Suspense>` and await it there, even for known static params |
| Depends on `searchParams` | `?q=` | Always runtime: read inside `<Suspense>` |
| Mutation | save note | Server Action, re-check session, `updateTag` (read-your-writes) or `revalidateTag(tag, "max")` |

Rules that follow from this (the reasons matter, since they are what you will debug):

- **Cache scopes cannot read `cookies()`, `headers()` or `searchParams`.** The cache key would then depend on request data that is not part of the key. Read it outside, pass the values in as arguments. The only exception is `"use cache: private"`, which keeps results in the browser.
- **Never put a cookie-derived value in a shared cache.** Resolve the user first, then call an *unexported* cached function with the id, so no caller can pass someone else's id (see `lib/data.ts` in the starter).
- **Synchronous values such as `Date.now()`, `new Date()`, `Math.random()`, and `crypto.randomUUID()` need an explicit rendering boundary.** For a per-request value, put its Server Component under `<Suspense>` and call `await connection()` before reading it; a Suspense boundary alone does not defer a synchronous read. For an intentionally shared, stable value, use an async `"use cache"` function with a suitable `cacheLife`. Client-only values can be read in a Client Component effect. Never cache time-sensitive session validity in a shared cache.
- **Put `<Suspense>` as low as possible.** A boundary around the whole page makes the shell empty and hurts LCP. A boundary around only the personalised bit keeps the rest static.
- **Do not export `dynamic`, `revalidate`, `fetchCache` or `runtime = "edge"`.** Segment config is replaced by `use cache` + `cacheLife`; `runtime` is not supported with Cache Components.
- **`middleware.ts` is now `proxy.ts`** (Node runtime). Use it for optimistic redirects only; authorization belongs next to data (the DAL).
- **Keep `cacheLife` stale >= 30 s** on anything you want prefetched, and avoid very short revalidate (<1 s on the server) because the entry is then treated as dynamic.
- Tailwind CSS v4 uses the `@tailwindcss/turbopack` loader configured under `turbopack.rules` in `next.config.ts`; do not configure it through PostCSS.

## What goes where (read on demand)

| Task | Read |
|---|---|
| `use cache`, cacheLife profiles, tags, invalidation, PPR, build errors | `references/cache-components.md` |
| Login, cookie sessions, proxy, DAL, CSRF, logout, roles | `references/auth-sessions.md` |
| Metadata, canonical, OG, sitemap, robots, JSON-LD, i18n hreflang | `references/seo-metadata.md` |
| LCP/INP/CLS, images, fonts, scripts, bundle size, web workers, vitals | `references/performance-cwv.md` |
| `loading.tsx`, Suspense, `error.tsx`, `global-error`, `not-found`, forms | `references/errors-loading.md` |
| Fetching, dedupe, parallel vs waterfall, timeouts, retries, mutations | `references/data-and-api.md` |
| Keyboard, focus, labels, contrast, live regions, motion | `references/accessibility.md` |
| Tailwind v4 setup, tokens, dark mode, avoiding CLS and dead CSS | `references/tailwind.md` |
| Headers, CSP (nonce vs static), env vars, secrets, Server Action safety | `references/security.md` |

Read only what the task needs. For a "full production app" request, read cache-components, auth-sessions and errors-loading first.

## Conventions the starter and checker enforce

- App Router only, TypeScript strict, `@/*` alias, `server-only` on every module that touches secrets or the session.
- Route props use the generated helpers (`PageProps<"/blog/[slug]">`, `LayoutProps<"/">`), produced by `next typegen`. `params` and `searchParams` are Promises. With `partialPrefetching: true`, pass them into a child rendered under `<Suspense>` and await there; do not await URL-specific props at the top of a page before its boundary. `generateMetadata` can await its props independently.
- `cookies()`, `headers()`, `draftMode()` are async: always `await`.
- Session cookie: `httpOnly`, `secure` in production, `sameSite: "lax"`, `path: "/"`, `maxAge`, and the `__Host-` prefix in production. Never store tokens in `localStorage`.
- Images through `next/image` with explicit `width`/`height` or `fill` + `sizes`; `preload` (not the removed `priority`) on the LCP image only; meaningful `alt`.
- Fonts through `next/font` with `display: "swap"`; scripts through `next/script` with `afterInteractive`/`lazyOnload`, or `@next/third-parties`.
- Links through `next/link`; interactive things are `<button>`/`<a>`, never `<div onClick>`.
- Every route group that can fail has an `error.tsx`; the app has `global-error.tsx` and `not-found.tsx`; expected failures (validation, wrong password) are returned from Server Actions, not thrown.
- One `<h1>` per page, a skip link, `lang` on `<html>`, visible `:focus-visible`, `prefers-reduced-motion` honoured.

## Honest limits

- The starter was written against the Next 16.4 docs but was **not compiled in the authoring environment**; run `pnpm install && pnpm typecheck && pnpm build` first and fix any drift against your installed version.
- `lib/users.ts` is a deliberate stub (it throws). Wire your own user store or identity provider; do not ship fake auth.
- Lighthouse numbers depend on content and hosting. The skill sets up the structure that makes good scores possible; measure with real-user vitals (`/api/vitals`) and `next build` output.
