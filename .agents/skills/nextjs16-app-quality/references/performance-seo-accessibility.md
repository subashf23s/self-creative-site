# Performance, SEO, and Accessibility

## SEO and Metadata Checklist

- **Root & Page Metadata:** Export `metadata` or `generateMetadata` with `metadataBase`, `title` template, concise `description`, `alternates.canonical`, `openGraph`, and `twitter` card fields.
- **Crawl & Discovery:** Provide `app/robots.ts` and `app/sitemap.ts` (or dynamic sitemap generation for large catalogs). Keep private/authenticated routes (`dashboard`, `settings`, `api`) disallowed or `robots: { index: false, follow: false }`.
- **Structured Data:** Render validated JSON-LD (`<script type="application/ld+json">`) for articles, products, breadcrumbs, or organization schemas, escaping `<` as `\u003c`.
- **Semantic Hierarchy:** Enforce exactly one `<h1>` per page describing the primary view, followed by sequential `<h2>`–`<h4>` headings.

## Accessibility (WCAG 2.2 AA Baseline)

- **Landmarks & Skip Link:** Include a visible-on-focus "Skip to main content" link targeting `<main id="main-content">`, plus `<header>`, `<nav aria-label="...">`, and `<footer>`.
- **Forms & Errors:** Pair every input with an explicit `<label htmlFor="...">` or `aria-label`. Link field validation errors via `aria-describedby` and `aria-invalid="true"`. Announce async submission results via `role="status"` or `aria-live="polite"`.
- **Keyboard & Focus:** Ensure all interactive controls are reachable via `Tab`, dismissible via `Escape` (modals, popovers, drawers), and styled with clear `:focus-visible` outlines. Never remove focus outlines without a high-contrast replacement.
- **Motion & Contrast:** Respect `@media (prefers-reduced-motion: reduce)` and maintain at least 4.5:1 contrast for body text (3:1 for large text and UI components).

## Assets, Bundles, and Network Optimization

- **Images:** Use `next/image` with accurate `width`/`height` or `fill` + `sizes` to prevent CLS and oversized downloads. Mark the above-the-fold LCP image with `priority` (or `preload` per Next.js 16 docs) and leave below-the-fold images lazy-loaded.
- **Fonts:** Load fonts via `next/font/google` or `next/font/local` with `display: 'swap'` and CSS variables so fallback metrics prevent layout shift.
- **Bundle Discipline:**
  - Keep heavy libraries (charts, rich-text editors, PDF viewers, syntax highlighters) out of the initial critical bundle using `next/dynamic(..., { ssr: false })` or dynamic `import()` on user interaction.
  - Import specific functions/icons rather than barrel exports that defeat tree-shaking.
- **Off-Main-Thread Work:** Use Web Workers (`new Worker(new URL('./worker.ts', import.meta.url))`) only when profiling confirms long tasks (>50ms) from CPU-bound client work (e.g., CSV parsing, client-side search indexing, image transforms). Do not add Worker complexity for trivial UI state.

## Core Web Vitals Targets and Measurement

| Metric | Target (75th Percentile) | Primary Levers |
| :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | <= 2.5s | Static shell prerendering, preloaded LCP image, fast TTFB via `'use cache'` |
| **INP** (Interaction to Next Paint) | <= 200ms | Small `'use client'` islands, `useTransition` for non-urgent updates, offloading heavy JS |
| **CLS** (Cumulative Layout Shift) | <= 0.1 | `next/font`, explicit image/media dimensions, skeleton fallbacks matching final layout |

### Measurement Discipline

Never claim performance or accessibility is optimized without evidence. Verify with:
- `next build` route output and bundle analyzer (`@next/bundle-analyzer` or Next.js built-in experimental analyzer if configured)
- Lighthouse / Chrome DevTools Performance trace in production mode (`next start`)
- Automated accessibility checks (`axe-core` / Playwright) plus manual keyboard-only walkthrough
- Real User Monitoring (RUM) via `useReportWebVitals` or provider analytics in production
