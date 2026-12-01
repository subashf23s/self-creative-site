# Performance and Core Web Vitals

Targets (75th percentile of real users): **LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1**. Measure with `useReportWebVitals` (starter sends to `/api/vitals`) and Lighthouse for lab checks.

## Contents
1. LCP
2. INP and off-main-thread work
3. CLS
4. Images
5. Fonts
6. Scripts and third parties
7. JavaScript size
8. Network and caching headers
9. Measuring

## 1. LCP

- The static shell is on the CDN, so TTFB is low. Keep the LCP element (hero image or headline) *in the shell*, not behind Suspense.
- Mark the LCP image with `preload` (Next 16; `priority` was removed) and give it `sizes`. Only one or two images per page.
- Avoid client-side fetch for above-the-fold content, and avoid fonts that block the headline (use `display: swap`).
- Do not lazy-load the LCP image.

## 2. INP and off-main-thread work

INP is bad when the main thread is busy at interaction time. Remedies, in order:
1. Ship less client JavaScript: keep components Server Components by default; add `"use client"` to the smallest leaf (a button, a form), not a whole page.
2. Break long tasks: `startTransition` for non-urgent state updates, `useDeferredValue` for filtering big lists, `scheduler.yield()` (feature-detect) in loops.
3. **Move CPU-heavy work to a Web Worker.** The starter has `lib/workers/heavy.worker.ts` and `hooks/use-heavy-worker.ts`. Use `new Worker(new URL("./x.worker.ts", import.meta.url))` so the bundler emits it; create it in an effect and `terminate()` on unmount; ignore stale replies by id. Candidates: parsing large JSON/CSV, sorting/filtering thousands of rows, markdown, crypto, image processing. Messages are structured-cloned; transfer `ArrayBuffer`s for big binary data.
4. Third-party scripts off the main thread: Partytown (`strategy="worker"` in `next/script` is experimental and was dropped from several versions; prefer `@next/third-parties` and `lazyOnload`).
5. Virtualise long lists (`@tanstack/react-virtual`) rather than rendering thousands of nodes.
6. Debounce input handlers that hit the network; use `useActionState`/transitions so the UI responds immediately.

Workers cannot touch the DOM; they are for computation, not rendering. Do not use one for trivial work: the message round-trip costs more than it saves under ~50 ms of work.

## 3. CLS

- Always give images `width`/`height` or `fill` in a sized, positioned parent.
- Skeletons reserve the final dimensions (`h-16`, `aspect-video`).
- `next/font` with `adjustFontFallback` (default) matches fallback metrics.
- Never insert banners above existing content after load; reserve the space or overlay.
- Animate `transform`/`opacity`, not `height`/`top`.

## 4. Images

```tsx
import Image from "next/image";
<Image src={hero} alt="Describe the content, not 'image of'" sizes="(min-width:1024px) 960px, 100vw" preload />
```
- Static imports give intrinsic size and blur placeholder automatically. Remote images need `remotePatterns` (allow-list specific hosts) and explicit dimensions.
- `sizes` is the biggest lever: without it the browser may fetch a 2x-too-large file.
- Config: `formats: ["image/avif","image/webp"]`, `qualities` allow-list (Next 16 requires it for non-default qualities), long `minimumCacheTTL` for immutable assets.
- Decorative images: `alt=""`. Informative: concise, specific alt. SVG logos: inline or `next/image` with `unoptimized`.
- Use `loading="lazy"` (default) below the fold; do not set `fetchPriority="high"` on more than one.

## 5. Fonts

`next/font/google` or `next/font/local` self-hosts at build time (no runtime request to Google, no layout shift). One variable font with the needed `subsets`; load only the weights you use; expose as a CSS variable and map it in Tailwind `@theme`. Avoid `@import url(fonts.googleapis…)` in CSS.

## 6. Scripts and third parties

| Need | Use |
|---|---|
| Analytics, tag manager, maps, YouTube | `@next/third-parties` components (lazy by design) |
| Other script | `<Script src strategy="lazyOnload">`; `afterInteractive` only if needed soon; `beforeInteractive` almost never |
| Inline snippet | `<Script id="x">` with `afterInteractive` |

Each script has an `id` or `src`. Ask what each third party costs in INP before adding it. If a CSP is used, see security.md.

## 7. JavaScript size

- Server Components send no component JS. Keep heavy libraries on the server (markdown, syntax highlighting, date formatting).
- `next/dynamic` (with `ssr: false` only inside Client Components) for rarely used heavy widgets (charts, editors), shown after interaction.
- Prefer `import { x } from "lib/x"` subpaths; configure `experimental.optimizePackageImports` for icon/UI libraries that barrel-export.
- Review `next build` output and use `@next/bundle-analyzer` or `next experimental-analyze` (check your version) when a route's first-load JS grows.
- Do not import server-only code into Client Components (`server-only` makes this a build error).

## 8. Network and caching headers

- Immutable fingerprinted assets (`/_next/static`) get long cache automatically; do not override.
- Public API responses you proxy: `Cache-Control: public, s-maxage=…, stale-while-revalidate=…`. Authenticated: `private, no-store`.
- Enable compression and HTTP/2/3 at the host/CDN. Preconnect to a critical third-party origin with `<link rel="preconnect">` (rendered from layout `<head>` via the `metadata.other` or a plain `<link>`).
- `<Link>` prefetches visible links in production; disable (`prefetch={false}`) on long lists of rarely clicked links.
- Collapse request waterfalls (data-and-api.md): start independent fetches together.

## 9. Measuring

- Field: `useReportWebVitals` -> `/api/vitals` -> your analytics. Look at p75 per route and per device class.
- Lab: Lighthouse (mobile, throttled) on a production build, Chrome DevTools Performance for long tasks, the "Performance Insights" LCP breakdown.
- A regression test: run Lighthouse CI against `next start` with budgets for LCP/CLS/TBT.
