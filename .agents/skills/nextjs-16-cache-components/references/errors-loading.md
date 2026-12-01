# Resilient error and loading states

## Contents
1. Loading hierarchy
2. Error boundaries
3. Expected vs unexpected errors
4. Not found
5. Forms and optimistic UI
6. Offline and slow networks
7. Checklist

## 1. Loading hierarchy

1. **Granular `<Suspense>`** around each independent data source (best): the rest of the page is interactive immediately.
2. **`loading.tsx`** in a route segment: automatic Suspense around the segment's page, shown during navigation. Safety net for anything that suspends outside a boundary.
3. **Pending UI in the client**: `useActionState`'s `pending`, `useFormStatus`, `useTransition`, `useLinkStatus` for instant feedback on navigation.

Skeleton rules: same dimensions as the content (CLS), `aria-hidden` on decorative blocks, one `role="status"` + `sr-only` "Loading…" per region, `motion-reduce:animate-none`.

## 2. Error boundaries

| File | Catches | Notes |
|---|---|---|
| `app/error.tsx` | errors in the segment and children (not the layout of the same segment) | must be `"use client"`; receives `error` and `retry` |
| `app/<segment>/error.tsx` | narrower scope so the rest of the layout stays usable | put near risky widgets |
| `app/global-error.tsx` | errors in the root layout | must render `<html><body>`; keep tiny |
| `catchError` (from `next/error`) | wrap a component subtree anywhere | for widgets that can fail without taking down the page |

`retry` re-renders the segment's content and is the right recovery for failed fetches. `reset` (older prop) clears the error state and re-renders children; both exist in different versions, so check the installed docs and, if unsure, call whichever the types expose.

In production the error message sent to the client is redacted; only `error.digest` is available. Log the real error on the server (instrumentation `onRequestError`) and show the digest as a support reference.

Error boundaries do not catch: event handlers (use try/catch), async code outside render, errors in `proxy.ts`. Errors thrown in Server Actions *are* caught when thrown, but expected failures should be returned.

## 3. Expected vs unexpected errors

- **Expected** (validation, wrong password, conflict, rate limit): return a value from the Action (`{ errors }`, `{ message }`) and render it next to the field with `aria-describedby`. No boundary involved.
- **Unexpected** (backend down, bug): throw; the nearest `error.tsx` renders.
- Network calls: timeout (5 s), bounded retry only for idempotent GETs, a typed `ApiError`. The starter's `lib/api.ts` does this.
- For non-critical data, catch and degrade: render the page without the recommendations widget rather than failing the page.

## 4. Not found

- `notFound()` from a Server Component renders the nearest `not-found.tsx` with status 404 (when called before streaming starts).
- Root `app/not-found.tsx` handles unmatched URLs. Give it a link home and keep it static.
- `forbidden()` / `unauthorized()` are available behind `experimental.authInterrupts` with `forbidden.tsx` / `unauthorized.tsx`; for most apps redirecting to login is simpler.

## 5. Forms and optimistic UI

`useActionState(action, undefined)` gives `[state, formAction, pending]`; the form works before hydration (progressive enhancement). Disable the submit while pending, announce results in an `aria-live` region, and move focus to the first invalid field if you want extra polish. For instant UI use `useOptimistic`; the Action's real result replaces the optimistic value and failures roll back automatically.

## 6. Offline and slow networks

Show a retry affordance rather than an infinite spinner: timeouts on client fetches (`AbortSignal.timeout`), an "offline" banner via `navigator.onLine` events if the app is interactive offline. Do not cache authenticated HTML in a service worker without care.

## 7. Checklist
- [ ] every data region has its own Suspense + sized skeleton
- [ ] `error.tsx` (with retry), `global-error.tsx`, `not-found.tsx` exist
- [ ] expected errors returned, not thrown; messages are user-safe
- [ ] status regions use `role="status"`/`aria-live`; alerts use `role="alert"`
- [ ] 404s return 404, not 200
