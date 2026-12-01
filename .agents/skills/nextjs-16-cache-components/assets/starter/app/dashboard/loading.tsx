import { ListSkeleton } from "@/components/skeletons";

// Shown instantly while the route's runtime data resolves. Prefer granular <Suspense> inside the page,
// and keep this as the safety net for anything that suspends outside a boundary.
export default function Loading() {
  return (
    <>
      <div aria-hidden className="h-9 w-48 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      <div className="mt-8">
        <ListSkeleton />
      </div>
    </>
  );
}
