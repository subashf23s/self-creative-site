/**
 * Skeletons must reserve the same space as the content they stand in for, otherwise the swap shifts
 * the layout (CLS). Give them fixed heights or aspect ratios that match the real UI.
 */
export function UserMenuSkeleton() {
  return <div aria-hidden className="h-9 w-32 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />;
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} aria-hidden className="h-16 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
      ))}
    </div>
  );
}
