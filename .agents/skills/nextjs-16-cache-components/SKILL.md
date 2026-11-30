---
name: nextjs-16-cache-components
description: Build and review Next.js 16+ App Router applications with Cache Components enabled, Tailwind CSS, SEO, Core Web Vitals, accessibility, asset/network optimization, off-main-thread work, resilient error/loading states, optimized API calls, and cookie-based session handling. Use when working on Next.js 16+ projects, configuring cacheComponents, using use cache, cacheLife, cacheTag, or updateTag, implementing cookie sessions, or auditing performance, SEO, and accessibility.
---
# Next.js 16 Cache Components

Opinionated engineering guide for building, refactoring, and reviewing Next.js 16+ App Router apps with `cacheComponents` enabled [cite: 1.1.1, 1.1.3].

## When to Use

* Developing or refactoring Next.js 16+ App Router features with `cacheComponents: true` in `next.config.ts` [cite: 1.1.1, 1.2.1].
* Designing public vs. authenticated cookie-session flows without leaking user state into shared caches [cite: 1.1.2, 1.1.3].
* Optimizing Core Web Vitals (LCP, INP, CLS), bundle size, asset/network loading, off-main-thread work, SEO, and accessibility.
* Adding resilient loading boundaries (`loading.tsx`, `Suspense`) and error boundaries (`error.tsx`, `global-error.tsx`).

## Steps

### 1. Configure Cache Components and Explicit Caching

Enable `cacheComponents: true` at the top level of `next.config.ts` and remove legacy route segment configs such as `dynamic`, `revalidate`, `fetchCache`, or `runtime` exports [cite: 1.1.1, 1.2.1].

* Treat data fetching as uncached by default; wrap shareable async data functions or UI components in `"use cache"` and set an explicit `cacheLife` profile inside the cache scope [cite: 1.1.1, 1.1.3, 1.1.4].
* Tag cacheable entities with `cacheTag(...)`, invalidate immediately after user mutations in Server Actions with `updateTag(...)`, and use `revalidateTag(...)` for background staleness where appropriate [cite: 1.1.2, 1.1.4].
* Never read request-time APIs (`cookies()`, `headers()`, `searchParams`) inside a shared `"use cache"` function [cite: 1.1.3]. Read session or request inputs outside the cached scope and pass explicit, normalized parameters in as cache keys [cite: 1.1.2, 1.1.3].
* Wrap dynamic or request-time subtrees in `<Suspense>` (or `loading.tsx`) so Next.js can prerender a static shell and stream dynamic slots [cite: 1.1.2, 1.1.4, 1.2.1].

### 2. Handle Cookie Sessions Safely

Keep public catalog/content shells cached across visitors while isolating authenticated session state.

* Read session cookies in a Server Component or Server Action outside shared `"use cache"` functions, or call `connection()` before uncached request-time checks when needed [cite: 1.1.2, 1.1.3].
* Verify and parse session cookies server-side with `HttpOnly`, `Secure`, `SameSite` attributes; never trust raw cookie strings or pass unverified tokens into cache keys.
* Stream personalized account/cart/session UI inside `<Suspense>` boundaries so anonymous visitors still receive fast static shells [cite: 1.1.4].
* Never attach per-user identifiers to shared public cache tags [cite: 1.1.4].

### 3. Optimize API Calls, Network, and Assets

* Deduplicate per-request reads with `React.cache` and avoid waterfall fetches by parallelizing independent async calls with `Promise.all` [cite: 1.1.1].
* Prefer Server Components and Server Actions for internal data access and mutations instead of round-tripping through redundant client `fetch` wrappers.
* Optimize images with `next/image` (explicit `sizes`, `priority` or `preload` on the LCP hero image only, proper aspect ratios to prevent CLS) and load fonts via `next/font` with `display: "swap"`.

### 4. Protect Core Web Vitals and Off-Main-Thread Work

* **LCP:** Keep the primary hero media and above-the-fold text in the initial static shell or fast stream; avoid blocking above-the-fold renders on client hydration.
* **INP:** Keep event handlers lightweight, defer non-urgent state updates with `startTransition` or `useDeferredValue`, and avoid heavy synchronous loops during input.
* **CLS:** Reserve fixed dimensions or aspect ratios for images, embeds, banners, and skeleton fallbacks.
* **Off-Main-Thread Work:** Offload heavy JSON parsing, sorting/filtering of large datasets, image/canvas processing, or compression to Web Workers, and keep client bundles lean by avoiding unnecessary client-side libraries.

### 5. Style with Tailwind CSS, SEO, and Accessibility

* **Tailwind CSS:** Use semantic design tokens and utility classes cleanly; avoid runtime style recalculation or dynamic class string concatenation that breaks static extraction.
* **SEO:** Export `generateMetadata` (and `generateStaticParams` where routes prerender) alongside structured JSON-LD data, canonical URLs, and semantic heading hierarchy (`h1` through `h6`).
* **Accessibility:** Use semantic HTML landmarks (`header`, `nav`, `main`, `footer`), accessible labels and keyboard focus management on interactive controls, sufficient color contrast, and `prefers-reduced-motion` support.

### 6. Build Resilient Loading and Error States

* Pair route segments and dynamic slots with `Suspense` fallbacks and `loading.tsx` skeletons that match the layout geometry.
* Add `error.tsx` boundaries with recovery (`reset()`) and a root `global-error.tsx` fallback so partial failures degrade gracefully without taking down the entire application.

## Gotchas

* **Testing in dev mode only:** Cache Components and prerendering behavior must be verified with a production build (`next build` and `next start`), not `next dev` alone [cite: 1.1.5].
* **Short `cacheLife` profiles breaking static shells:** Setting very short `stale`, `revalidate`, or `expire` values can prevent a cache entry from being included in the prerendered static shell [cite: 1.1.3, 1.1.5].
* **Hidden/preserved state during navigation:** Because Cache Components uses React `Activity` to keep hidden routes mounted during client navigation, reset transient modals, menus, or form drafts cleanly when visibility or route context changes [cite: 1.2.1].
