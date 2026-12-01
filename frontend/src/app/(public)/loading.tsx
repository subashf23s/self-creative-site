export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="h-12 w-2/3 animate-pulse rounded-xl bg-surface-muted" />
      <div className="mt-4 h-6 w-1/2 animate-pulse rounded-xl bg-surface-muted" />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <div className="h-48 animate-pulse rounded-2xl bg-surface-muted" />
        <div className="h-48 animate-pulse rounded-2xl bg-surface-muted" />
        <div className="h-48 animate-pulse rounded-2xl bg-surface-muted" />
      </div>
    </div>
  );
}
