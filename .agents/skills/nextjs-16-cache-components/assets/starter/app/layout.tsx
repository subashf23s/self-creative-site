import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { SITE } from "@/lib/site";
import { SkipLink } from "@/components/skip-link";
import { UserMenu } from "@/components/user-menu";
import { UserMenuSkeleton } from "@/components/skeletons";
import { WebVitals } from "@/components/web-vitals";
import "./globals.css";

// Self-hosted at build time, no request to Google at runtime. `display: swap` shows fallback text
// immediately and `adjustFontMetrics` (default) keeps the swap from shifting the layout.
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url), // resolves relative canonical/OG URLs
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name, locale: SITE.locale },
  twitter: { card: "summary_large_image" },
  // Do NOT set alternates.canonical here: it would be inherited by every page. Set it per page.
};

// Never set maximumScale or userScalable=no: it blocks pinch-zoom (WCAG 1.4.4).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={SITE.lang} className={inter.variable}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <SkipLink />
        <header className="border-b border-border">
          <nav aria-label="Main" className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
            <Link href="/" className="text-lg font-semibold">
              {SITE.name}
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/blog/hello-world" className="text-sm hover:underline">
                Blog
              </Link>
              {/* Session-dependent, so it streams in. The header chrome stays in the static shell. */}
              <Suspense fallback={<UserMenuSkeleton />}>
                <UserMenu />
              </Suspense>
            </div>
          </nav>
        </header>
        {/* tabIndex=-1 lets the skip link move focus here in every browser */}
        <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-10 outline-hidden">
          {children}
        </main>
        <footer className="mx-auto max-w-5xl px-4 py-10 text-sm text-muted-foreground">
          {/* No new Date() here: it would fail prerendering. Use a constant or a cached helper. */}
          <p>&copy; {SITE.name}</p>
        </footer>
        <WebVitals />
      </body>
    </html>
  );
}
