# Resilience, API Design, and Verification

## Data Fetching and API Architecture

1. **Prefer direct DAL calls in Server Components:** Avoid `fetch('http://localhost:3000/api/...')` from Server Components; call the DAL function directly to eliminate network hops and header forwarding bugs.
2. **Use Route Handlers intentionally:** Reserve `app/api/**/route.ts` for external webhooks, third-party callbacks, file uploads/downloads, and client-side polling/streaming endpoints.
3. **Eliminate waterfalls:**
   - Start independent async operations concurrently with `Promise.all` or `Promise.allSettled`.
   - Wrap per-request shared lookups in React `cache()`.
   - Stream slow secondary panels independently via `<Suspense>` rather than blocking the primary page shell.

## Input Validation and External Call Resilience

### Schema Validation at Every Entry Point

Validate `params`, `searchParams`, Route Handler payloads, Server Action inputs, and external API responses before use:

```ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const QuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100).default(1),
  q: z.string().trim().max(100).optional(),
});

export async function GET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams);
  const parsed = QuerySchema.safeParse(raw);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid query parameters', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // Proceed with validated parsed.data
  return NextResponse.json({ page: parsed.data.page });
}
```

### Timeouts, Retries, and Rate Limiting

- **Outbound Timeouts:** Always pass `signal: AbortSignal.timeout(8000)` (or appropriate SLA budget) to outbound `fetch()` calls so hung upstream services do not exhaust serverless concurrency.
- **Bounded Retries:** Retry only idempotent requests (`GET`, `HEAD`, or requests with idempotency keys) on transient `429` / `503` / network errors using exponential backoff with jitter (max 2–3 attempts).
- **Rate Limiting:** Protect public mutations, auth endpoints, and expensive search routes with distributed rate limiting (e.g., Redis/KV sliding window), returning `429 Too Many Requests` with a `Retry-After` header.

## Resilient UI States

Every route segment and interactive mutation should account for non-happy paths:

- **Loading (`loading.tsx` / `<Suspense>`):** Match skeleton geometry to final rendered content to prevent CLS.
- **Errors (`error.tsx`):** Provide a `'use client'` error boundary with a user-safe message, error digest logging, and a `reset()` recovery button. Never leak stack traces or SQL errors to the UI.
- **Not Found (`not-found.tsx`):** Call `notFound()` when a requested resource ID does not exist or is unauthorized to avoid leaking existence.
- **Form Pending & Error States:** Disable duplicate submits during pending transitions, preserve user input on validation failure, and surface actionable field-level and form-level error messages.

## Pre-Delivery Verification Checklist

Run and verify every applicable check before finishing a task:

- [ ] **Static analysis:** Typecheck (`tsc --noEmit`) and linter (`eslint` / `biome`) pass with zero new errors.
- [ ] **Tests:** Unit, integration, and E2E tests pass (`npm test` / `pnpm test` / `bun test`).
- [ ] **Production build:** `next build` succeeds cleanly with expected static/dynamic/cached route behavior.
- [ ] **Cache & auth isolation:** User-specific reads are either outside `'use cache'` or keyed by verified `userId`; mutations invalidate exact cache tags.
- [ ] **Accessibility & UX:** Keyboard navigation, focus management, labels, and loading/error/empty states verified.
- [ ] **Evidence-based claims:** Any performance or bundle assertions cite actual build/profiling measurements.
