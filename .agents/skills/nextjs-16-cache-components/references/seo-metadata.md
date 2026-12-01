# SEO and metadata

Search engines see the HTML the server sends. Cache Components helps because public pages are prerendered into the static shell, so the title, headings, body text, canonical and JSON-LD are all in the first response.

## Contents
1. Root metadata
2. Per-page metadata
3. Canonicals
4. Open Graph and social images
5. sitemap.ts and robots.ts
6. JSON-LD
7. Status codes and redirects
8. Internationalisation
9. Checklist

## 1. Root metadata (`app/layout.tsx`)

```ts
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!),
  title: { default: "Site", template: "%s | Site" },
  description: "…",
  openGraph: { type: "website", siteName: "Site" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fff" };
```
`metadataBase` makes relative URLs in canonical/OG absolute. Do not set `alternates.canonical` at the root: it is inherited, so every page would claim the homepage as canonical.

## 2. Per-page metadata

Static pages export `metadata`; dynamic pages export `generateMetadata`. With Cache Components, `generateMetadata` may call cached functions (`getPost`), and the call is deduplicated with the page's own call. If it reads uncached request data, metadata streams after the shell, which most crawlers handle but is slower, so keep metadata inputs cacheable.

- Title 50 to 60 characters, unique per page. Description 120 to 160, unique, written for humans.
- One `<h1>` per page that matches the intent of the title.
- Private or thin pages (`/login`, `/dashboard`, search results): `robots: { index: false }`.

## 3. Canonicals

Every indexable page sets `alternates: { canonical: "/path" }` (relative, resolved against `metadataBase`). Canonicalise away tracking params and sort/filter variants. Pick one of trailing slash or not and keep to it (`trailingSlash` in config).

## 4. Open Graph and social images

Use file conventions: `opengraph-image.tsx` / `twitter-image.tsx` next to a route generate 1200x630 images with `ImageResponse`. Keep fonts small and the generated image cached (route-level `"use cache"` is not needed; images are generated at build for static segments).

## 5. sitemap.ts and robots.ts

`app/sitemap.ts` returns public URLs with real `lastModified` (never `new Date()` on all entries). Over 50,000 URLs: `generateSitemaps()`. `app/robots.ts` disallows private paths and references the sitemap. These are cached by default; if they read uncached data they must follow the same Suspense/cache rules (use cached data functions).

## 6. JSON-LD

Render with the `JsonLd` component (escapes `<`). Use types that match content: `Article`/`BlogPosting`, `Product` (+ `Offer`), `BreadcrumbList`, `Organization`, `WebSite`, `FAQPage` only if the FAQ is visible on the page. The data must match what the user sees; mismatches get ignored or penalised. Validate with Google's Rich Results Test.

## 7. Status codes and redirects

- Missing item: `notFound()` (404). Never render a "not found" message with a 200 (soft 404). With streaming, call `notFound()` before the first Suspense boundary resolves; the starter does this by awaiting the cached `getPost` at the top of the page.
- Moved URLs: `redirects()` in `next.config.ts` (permanent 308) rather than client redirects.
- Do not block rendering of public content behind a client-only fetch; crawlers may not run it.

## 8. Internationalisation

Use a `[locale]` segment, `alternates.languages` for hreflang (including `x-default`), and `<html lang>` set from the segment. Each locale has its own canonical.

## 9. Checklist
- [ ] `metadataBase`, unique title/description, canonical per page
- [ ] `notFound()` for missing data; private pages noindex + disallowed
- [ ] sitemap and robots exist, sitemap lists only canonical, indexable URLs
- [ ] JSON-LD escaped and truthful
- [ ] images have `alt`; headings are ordered; links have descriptive text
- [ ] LCP element is server-rendered and fast (see performance-cwv.md); Core Web Vitals are a ranking signal
