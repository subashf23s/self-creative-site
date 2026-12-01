export const SITE = {
  name: "{{APP_NAME}}",
  description: "A fast, accessible, SEO-ready Next.js application.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  lang: "en",
  locale: "en_US",
} as const;

/** Absolute URL for a path, used for canonical links, sitemap entries and JSON-LD. */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).toString();
}
