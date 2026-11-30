# Cache Components and Data Security

## Next.js 16+ Cache Components Model

When `cacheComponents: true` is enabled in `next.config.ts`, Next.js prerenders a static HTML shell at build time and streams dynamic holes at request time via `<Suspense>`.

### Decision Matrix

| Data Type | Pattern | Caching / Boundary |
| :--- | :--- | :--- |
| Static UI & marketing copy | Standard Server Component | Included in static shell automatically |
| Shared dynamic data (catalog, posts, config) | `'use cache'` + `cacheLife()` + `cacheTag()` | Cached across requests; revalidated on demand or schedule |
| User-specific data with repeatable reads | `'use cache'` taking `userId` as parameter | Cache key automatically includes `userId`; tag with `user:${userId}` |
| Real-time per-request data (notifications, live cart) | Uncached Server Component inside `<Suspense>` | Streams dynamically on every request without blocking shell |
| Mutations (Server Actions / Route Handlers) | `updateTag()` or `revalidateTag()` | Invalidates affected cache entries immediately or stale-while-revalidate |

### Safe `'use cache'` Pattern

Read request-scoped values (`cookies()`, `headers()`, `searchParams`) outside `'use cache'` and pass primitive/serializable arguments into the cached function:

```tsx
import { cacheLife, cacheTag } from 'next/cache';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth/session';
import { db } from '@/lib/db';

async function getCachedUserProjects(userId: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag(`projects:${userId}`);

  const rows = await db.project.findMany({
    where: { ownerId: userId },
    select: { id: true, name: true, updatedAt: true },
  });

  return rows;
}

export async function UserProjectsSection() {
  const cookieStore = await cookies();
  const session = await verifySession(cookieStore);
  if (!session) return null;

  const projects = await getCachedUserProjects(session.userId);
  return <ProjectList projects={projects} />;
}
```

### Cache Invalidation: `updateTag` vs `revalidateTag`

- **`updateTag(tag)`**: Use inside Server Actions when the user expects read-your-own-writes immediacy (e.g., creating an item and redirecting or re-rendering immediately).
- **`revalidateTag(tag, profile)`**: Use in Route Handlers, webhooks, or background jobs where stale-while-revalidate semantics are appropriate. Verify the exact second argument signature (`'max'` or cacheLife profile) against the installed Next.js 16 docs.

## Data Security Boundaries

### 1. Isolate Server-Only Modules

Install and import `server-only` in Data Access Layer (DAL) and secret-handling modules so accidental imports into Client Components fail at build time:

```ts
import 'server-only';
```

### 2. Return Narrow DTOs

Never pass full database entities (which may contain password hashes, internal flags, or PII) from Server Components to Client Components. Map results to explicit DTOs in the DAL:

```ts
export interface PublicProfileDTO {
  id: string;
  displayName: string;
  avatarUrl: string | null;
}
```

### 3. Environment Variable Hygiene

- Only prefix variables with `NEXT_PUBLIC_` when they are genuinely safe for browser exposure.
- Access server secrets (`DATABASE_URL`, `AUTH_SECRET`, API keys) inside server-only modules, never in shared utilities imported by client bundles.

### 4. Serialization Safety

Props passed from Server Components to `'use client'` components are serialized into the RSC flight payload visible in page source / network responses. Pass only the minimal fields the interactive component needs.
