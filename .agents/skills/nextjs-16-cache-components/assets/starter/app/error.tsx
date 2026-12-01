"use client";

import { useEffect } from "react";

/**
 * Catches errors from the route segment below the root layout (render, data and Server Function errors
 * that were thrown). `retry` re-renders the segment's content, which is the right recovery for a
 * failed fetch. The older `reset` prop still exists; check node_modules/next/dist/docs for your version.
 */
export default function RouteError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    // Send to your error tracker. In production the message is redacted; the digest links to server logs.
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted-foreground">We could not load this page. Your data is safe.</p>
      {error.digest ? <p className="mt-1 text-xs text-muted-foreground">Reference: {error.digest}</p> : null}
      <button type="button" onClick={() => retry()} className="mt-6 rounded-md bg-foreground px-5 py-2.5 font-medium text-background">
        Try again
      </button>
    </div>
  );
}
