# Data fetching and API calls

## Contents
1. Fetch on the server
2. Avoid waterfalls
3. Deduplicate and cache
4. Timeouts, retries, errors
5. Mutations
6. Route Handlers
7. Client-side fetching
8. Checklist

## 1. Fetch on the server

Fetch in Server Components (or cached data functions) so the browser makes no API calls, secrets stay on the server, and the result lands in the HTML. Put data functions in `lib/data.ts` with `server-only`, each wrapped with `"use cache"` + `cacheLife` + `cacheTag` when shareable. Return only the fields the UI needs (smaller cache entries, no accidental leaks of internal fields).

## 2. Avoid waterfalls

Sequential `await`s add latencies. Start independent requests together:

```ts
const [post, related] = await Promise.all([getPost(slug), getRelated(slug)]);
```
Or give each its own component under its own `<Suspense>` so they load in parallel and stream independently. Dependent data (needs the first result) is the only valid sequence; for that, fetch the parent in a cached function and pass the id down. Preload pattern: call the data function early without awaiting, then await later.

## 3. Deduplicate and cache

- `cache()` from React memoises per render pass (use for non-fetch calls such as DB queries); identical `fetch` GETs are deduplicated automatically.
- `"use cache"` memoises across requests. A cached function called by `generateMetadata` and the page hits the cache once.
- Tag every cache entry and invalidate by tag after writes.
- Do not cache per-user data in a shared cache (see auth-sessions.md section 4).
- Pagination/search: put page and query in the function arguments (cache key). Unbounded argument spaces (free-text search) should not be cached: read `searchParams` under Suspense and leave the call uncached or cache with a short life.

## 4. Timeouts, retries, errors

Use `lib/api.ts`:
- `AbortSignal.timeout(5000)`: a hung backend must not hold the stream open.
- Retry only idempotent GETs on 502/503/504 and network errors, with exponential backoff, max 2 tries. Never auto-retry POSTs.
- Throw a typed `ApiError(status)`; map 404 to `null` at the data layer so the page can `notFound()`.
- Forward auth with an explicit `Authorization` header built from the session; never forward the browser's whole `cookie` header to another service.
- Validate responses at the boundary with zod if the backend is not trusted.

## 5. Mutations

Server Actions are the default: they work without JS, revalidate caches in the same round trip, and share the session. Pattern: verify session -> validate -> call backend -> `updateTag` -> return state. Use `revalidateTag(tag, "max")` when serving stale briefly is fine. Do not call a Server Action from a Server Component render; use them for events and forms.

## 6. Route Handlers

Use for webhooks, third-party callbacks, file downloads, or when a non-React client needs an endpoint (e.g. `/api/vitals`). `GET` handlers are dynamic by default with Cache Components; if the response is cacheable, move the work into a `"use cache"` function. Validate input, check auth, set explicit `Cache-Control`. Avoid creating a Route Handler only to call it from your own Server Component: call the function directly.

## 7. Client-side fetching

Only for data that depends on client-only state after load (live updates, typeahead). Use SWR or TanStack Query for caching, dedupe, retry and focus revalidation; use `AbortController` to cancel stale requests; debounce typeahead; never put tokens in query strings. Prefer streaming Server Component data to the browser over a client fetch for first paint.

## 8. Checklist
- [ ] no browser-side fetch for first-paint data
- [ ] independent requests in parallel
- [ ] timeouts and bounded retries on GET only
- [ ] tags on all cached reads, invalidation on all writes
- [ ] only needed fields returned/cached
- [ ] secrets and internal URLs never prefixed `NEXT_PUBLIC_`
