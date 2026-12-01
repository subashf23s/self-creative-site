# {{APP_NAME}}

Next.js 16 · Cache Components · Tailwind CSS v4 · cookie sessions.

```bash
pnpm install
pnpm dev             # http://localhost:3000
pnpm typecheck       # next typegen && tsc --noEmit
pnpm build           # the real test for caching boundaries
pnpm check           # convention checker (scripts/check_nextjs.py)
```

## Before you ship

1. Implement `authenticate()` and `findUserById()` in `lib/users.ts` (they throw until you do).
2. Set `API_BASE_URL`, `NEXT_PUBLIC_SITE_URL` and a unique `SESSION_SECRET` (>= 32 chars) per environment.
3. Replace `lib/data.ts` calls with your backend; keep `"use cache"` + `cacheLife` + `cacheTag` at the call site.
4. Add `remotePatterns` to `next.config.ts` for any remote images, and decide on a CSP (see the skill's `references/security.md`).

## Layout

| Path | What |
|---|---|
| `proxy.ts` | optimistic redirect for signed-out visitors (UX, not security) |
| `lib/dal.ts` | all authorization lives here; `getCurrentUser` uses `"use cache: private"` |
| `lib/data.ts` | cached public data and per-user data (unexported cached fn takes the user id) |
| `lib/api.ts` | server API client: timeout, GET-only retries, typed errors |
| `actions/` | Server Actions: validate, re-check session, return expected errors as values |
| `app/blog/[slug]` (stored as `_slug_` in the skill; scaffold.py renames it) | SEO page: `generateStaticParams`, `generateMetadata`, JSON-LD, `notFound()` |
| `app/error.tsx`, `global-error.tsx`, `not-found.tsx` | resilient failure states |
| `lib/workers/`, `hooks/use-heavy-worker.ts` | off-main-thread work with a Web Worker |
| `components/web-vitals.tsx` + `app/api/vitals` | real-user LCP/INP/CLS reporting |
