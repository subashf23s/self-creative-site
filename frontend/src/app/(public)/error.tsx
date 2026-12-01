"use client";

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-28 text-center">
      <h2 className="font-display text-4xl text-ink">
        Unable to load this page
      </h2>
      <p className="mt-3 text-sm text-ink-soft">
        Something went wrong while rendering this content.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-full bg-night px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink"
      >
        Try again
      </button>
    </div>
  );
}
