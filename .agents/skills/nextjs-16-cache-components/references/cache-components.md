# Cache Components

## Contents
1. Enable it
2. The three directives
3. cacheLife and cacheTag
4. Invalidation: updateTag vs revalidateTag vs refresh
5. Static shell and Suspense
6. Dynamic routes
7. Build errors and fixes
8. Migration from older caching

## 1. Enable it

```ts
// next.config.ts
const nextConfig: NextConfig = {
  cacheComponents: true,     // replaces experimental.ppr / dynamicIO / useCache
  partialPrefetching: true,  // prefetch the static shell of linked routes (check your version's docs)
};
```
Remove `experimental.ppr`, `experimental.dynamicIO`, and any `export const dynamic|revalidate|fetchCache|runtime` in route files; these conflict with Cache Components.

## 2. The three directives

| Directive | Stored | Can read cookies/headers? | Use for |
|---|---|---|---|
| `"use cache"` | server (in-memory/default handler), shared | no | public data, shared UI |
| `"use cache: remote"` | platform cache handler, shared across instances | no | public data on serverless where in-memory is lost between invocations |
| `"use cache: private"` | browser only | yes (`cookies()`, `headers()`, `searchParams`) | per-user data that should still be prefetchable |

Place at top of a function, component, or file. Arguments and closed-over values become part of the cache key, so they must be serialisable. `children` and Server Actions can be passed through but not read.

```ts
export async function getPost(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("posts", `post:${slug}`);
  return apiFetch<Post>(`/posts/${slug}`);
}
```

Do not use `"use cache"` on a function that returns a `Response`/stream, or that reads request data. Read request data outside and pass the plain value in.

## 3. cacheLife and cacheTag

Built-in profiles: `seconds`, `minutes`, `hours`, `days`, `weeks`, `max`. Or inline `cacheLife({ stale: 300, revalidate: 900, expire: 86400 })`.

- `stale`: how long a client may use its copy without asking the server.
- `revalidate`: after this, the next request triggers a background refresh (stale-while-revalidate).
- `expire`: after this with no traffic, the next request waits for fresh data.

Pick by how wrong stale data is allowed to be. Marketing pages: `days`. Catalogue: `hours`. Dashboards: `minutes`. If the data is per-request by nature, do not cache it.

`cacheTag` can be called several times; tags are plain strings stored unencrypted, so use ids, never emails or tokens. Tag with both a collection tag (`posts`) and an item tag (`post:slug`) so you can invalidate either.

Stable wall-clock annotations, such as a copyright year, can use a cached read with `cacheLife("max")` so the value remains prerenderable:

```ts
import { cacheLife } from "next/cache";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}
```

## 4. Invalidation

| API | Where | Behaviour |
|---|---|---|
| `updateTag(tag)` | Server Actions only | Expires immediately; the next read waits for fresh data. Use after a user's own write (read-your-writes). |
| `revalidateTag(tag, "max")` | Actions and Route Handlers | Stale-while-revalidate: serves stale, refreshes in background. Use for webhooks and CMS updates. The one-argument form is deprecated. |
| `refresh()` | Server Actions | Re-renders the current route's *uncached* data without touching caches. |
| `revalidatePath(path)` | Actions/Handlers | Last resort when you do not own the tag. |

## 5. Static shell and Suspense

At build, Next prerenders each route and renders as far as it can without request data. Everything reachable is the **shell**. Anything that needs request data (cookies, headers, searchParams, uncached fetch, `connection()`) must sit under a `<Suspense>` so the shell can be sent without waiting; the fallback is part of the shell.

```tsx
export default function Page() {
  return (
    <>
      <h1>Dashboard</h1>             {/* static */}
      <Suspense fallback={<Skeleton/>}>
        <Notes />                    {/* reads cookies, streams */}
      </Suspense>
    </>
  );
}
```
Guidance: one boundary per independent data source, so a slow API cannot delay unrelated UI. Skeletons must reserve the final size (CLS).

Layouts persist across navigations and are not re-rendered, so a layout cannot protect a page. Do auth checks in the DAL, close to the data.

## 6. Dynamic routes

`/blog/[slug]` has unknown params at build time. Either:
- export `generateStaticParams` with at least one real entry (an empty array is a build error), and unknown slugs render on demand; or
- read `params` inside `<Suspense>` so the shell does not depend on it.

Call `notFound()` before any streamed output when the item is missing so the response gets a true 404 status (matters for SEO).

## 7. Build errors and fixes

| Error | Cause | Fix |
|---|---|---|
| `Uncached data was accessed outside of <Suspense>` | request data or uncached fetch in the shell | add `<Suspense>` lower in the tree, or add `"use cache"` if the data is shareable |
| `Route used cookies() inside "use cache"` | request API in a cache scope | read outside and pass in, or use `"use cache: private"` |
| `Route used new Date() / Math.random() before accessing uncached data` | non-deterministic value during prerender | move into a client effect, a Suspense child, or a cached function |
| `generateStaticParams must return at least one` | empty array with Cache Components | return a real sample, or read params in Suspense |
| `Route segment config "dynamic" is not compatible` | old config | delete the export, use `use cache`/`cacheLife` |
| `"use cache" functions must be async` | sync function | make it `async` |
| Serialisation error on args | class instances/functions as args | pass plain data |

## 8. Migration

| Old | New |
|---|---|
| `export const revalidate = 3600` | `"use cache"; cacheLife({ revalidate: 3600 })` |
| `export const dynamic = "force-dynamic"` | remove; read request data under `<Suspense>` |
| `export const dynamic = "force-static"` | remove; `"use cache"` |
| `fetch(url, { next: { revalidate, tags } })` | still works inside a cache scope, but prefer `"use cache"` + `cacheLife` + `cacheTag` around the function |
| `unstable_cache` | `"use cache"` |
| `middleware.ts` | `proxy.ts` |
| `revalidateTag(t)` | `revalidateTag(t, "max")` or `updateTag(t)` in Actions |
