# Provider-Agnostic Authentication and Cookie Sessions

## Core Principles

1. **Adapt to the project's auth stack:** If the repository already uses an auth provider or library (e.g., Clerk, Auth0, WorkOS, Better Auth, Supabase, Auth.js, or a custom backend session service), integrate with its server SDK rather than introducing a parallel auth mechanism.
2. **Never trust routing guards alone:** `proxy.ts` (or `middleware.ts` in older setups) is useful for optimistic redirects, but every DAL query, Server Action, and Route Handler must independently verify the session and enforce authorization.

## Cookie Configuration Standard

When managing session cookies directly or configuring an auth SDK's cookie options:

- `httpOnly: true` — prevents client-side JavaScript (`document.cookie`) from reading the session token.
- `secure: process.env.NODE_ENV === 'production'` — ensures transmission only over HTTPS in production while allowing `localhost` HTTP development.
- `sameSite: 'lax'` — protects against cross-site POST CSRF while allowing top-level navigations (use `'strict'` for high-security internal apps).
- `path: '/'` — scopes the cookie consistently across the App Router.
- `maxAge` / `expires` — set explicit bounded lifetimes and rotate tokens on privilege elevation or sign-in.

## Provider-Agnostic Session Verification Pattern

Wrap the project's session verification in a single server-only module (`src/lib/auth/session.ts`) wrapped with React `cache()` so multiple Server Components in a single request share one verification call:

```ts
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export interface VerifiedSession {
  userId: string;
  role: 'user' | 'admin';
  expiresAt: Date;
}

export const getCurrentSession = cache(async (): Promise<VerifiedSession | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  if (!token) return null;

  // Delegate to the project's JWT verifier, session store, or auth provider SDK
  return verifyProjectSessionToken(token);
});

export async function requireSession(): Promise<VerifiedSession> {
  const session = await getCurrentSession();
  if (!session) {
    redirect('/login');
  }
  return session;
}
```

## Authorization in DAL and Mutations

Always combine authentication (`requireSession()`) with resource-level authorization (`ownerId === session.userId` or RBAC policy check):

```ts
'use server';

import { z } from 'zod';
import { updateTag } from 'next/cache';
import { requireSession } from '@/lib/auth/session';
import { db } from '@/lib/db';

const DeleteProjectSchema = z.object({
  projectId: z.string().min(1),
});

export async function deleteProjectAction(rawInput: unknown) {
  const session = await requireSession();
  const { projectId } = DeleteProjectSchema.parse(rawInput);

  const deleted = await db.project.deleteMany({
    where: {
      id: projectId,
      ownerId: session.userId, // Enforces ownership in the query itself
    },
  });

  if (deleted.count === 0) {
    throw new Error('Project not found or access denied');
  }

  updateTag(`projects:${session.userId}`);
}
```

## CSRF and Origin Validation

- **Server Actions:** Next.js automatically validates `Origin` against `Host` / `x-forwarded-host` for Server Actions. Ensure reverse proxies forward accurate host headers (`serverActions.allowedOrigins` in `next.config.*` if behind custom domains/proxies).
- **Route Handlers (`POST`, `PUT`, `PATCH`, `DELETE`):** For cookie-authenticated Route Handlers called by the browser, verify the `Origin` header matches the application host, and reject unexpected `Content-Type` headers.
- **Session Lifecycle:** Clear cookies explicitly on sign-out (`cookieStore.delete('session')`), invalidate server-side session records if stateful, and regenerate session identifiers upon login or password/MFA changes.
