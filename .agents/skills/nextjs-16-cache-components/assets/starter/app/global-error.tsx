"use client";

import "./globals.css";

/**
 * Last resort: replaces the root layout when the layout itself fails, so it must render its own
 * <html> and <body>. Keep it dependency-free and cheap (no data fetching, no custom fonts).
 */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center bg-background text-foreground">
        <main role="alert" className="text-center">
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <button type="button" onClick={() => retry()} className="mt-6 rounded-md bg-foreground px-5 py-2.5 font-medium text-background">
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
