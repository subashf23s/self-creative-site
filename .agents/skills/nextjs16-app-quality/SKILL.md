---
name: nextjs16-app-quality
description: Build, review, and optimize Next.js 16+ App Router applications with Cache Components, Tailwind CSS, provider-agnostic secure cookie sessions, resilient data fetching, and production-grade SEO, Core Web Vitals, and accessibility. Use when working on Next.js 16+ projects, configuring cacheComponents or partialPrefetching, implementing use cache, cacheLife, cacheTag, or updateTag, auditing auth/session boundaries, or optimizing performance, SEO, and accessibility.
---

# Next.js 16+ App Quality

Build and review production-grade Next.js 16+ App Router applications that adapt to the target repository's installed versions, architecture, and conventions.

## When to Use

- Scaffolding, building, or refactoring Next.js 16+ App Router features
- Enabling or auditing Cache Components (`cacheComponents`), `use cache`, `cacheLife`, `cacheTag`, `updateTag`, or `revalidateTag`
- Implementing or reviewing provider-agnostic server-verified cookie sessions and Data Access Layer (DAL) authorization
- Optimizing Core Web Vitals, bundle sizes, asset delivery, SEO metadata, or WCAG accessibility
- Preparing or auditing a Next.js application for production readiness

## Workflow

### 1. Inspect Repository Before Editing

Before proposing changes or generating code, inspect the project environment so recommendations match installed packages rather than assuming a greenfield template:

1. Check `package.json` for exact versions of `next`, `react`, `react-dom`, `tailwindcss`, TypeScript, testing tools, and existing auth/ORM/UI libraries.
2. Read `AGENTS.md`, `CLAUDE.md`, `next.config.*`, `tsconfig.json`, and CSS entrypoints (`app/globals.css`, `tailwind.config.*`).
3. Inspect local framework documentation in `node_modules/next/dist/docs/` if present to verify exact API signatures and experimental flags for the installed Next.js patch version.
4. Map existing directory structure (`app/` vs `src/app/`), existing auth helpers, DAL modules, and npm scripts (`typecheck`, `lint`, `test`, `build`).

### 2. Configure App Router and Cache Components

- **New projects:** Enable `cacheComponents: true` in `next.config.*` by default. Check installed Next.js docs before setting `experimental.partialPrefetching` or related flags, as flag names vary across 16.x releases.
- **Existing projects:** Migrate to `cacheComponents: true` only when compatible with existing route segment configs (`dynamic`, `revalidate`, `fetchCache`) and within task scope.
- **Static shell + Suspense:** Keep layouts and static shells prerenderable. Wrap dynamic, request-time components (`cookies()`, `headers()`, `searchParams`, uncached database reads) inside `<Suspense>` boundaries so static shells stream immediately.
- **Server/Client boundaries:** Default to Server Components. Push `'use client'` down to small interactive leaf components and pass serializable props across the boundary.
- **Tailwind CSS adaptation:** Detect Tailwind v4 (`@import "tailwindcss";` and `@theme` in CSS) vs v3 (`tailwind.config.*` with `@tailwind` directives) and follow the repository's existing styling setup.

For detailed caching directives, invalidation patterns, and security boundaries, read `references/cache-data-security.md`.

### 3. Enforce Sessions and Data Security

- **Provider-agnostic auth:** Reuse the repository's established auth provider or library if present. Do not mandate Auth.js or a custom database session store when an SDK is already configured.
- **Server-verified cookie sessions:** Store session tokens in `HttpOnly`, `Secure` (in production), `SameSite=Lax` (or `Strict`) cookies. Verify session integrity and expiration on the server on every authenticated request.
- **Authorize at data boundaries:** Never rely solely on `proxy.ts` / `middleware.ts` for security. Enforce authentication and ownership checks inside the Data Access Layer (DAL), Server Actions, and Route Handlers.
- **Narrow DTOs & secrets:** Return minimal Data Transfer Objects from the DAL instead of raw ORM records. Keep secrets out of `NEXT_PUBLIC_*` variables and Client Component props.

For cookie lifecycle patterns, CSRF protection, and DAL authorization examples, read `references/auth-sessions.md`.

### 4. Build Reliable Data Flows and UI States

- **Direct DAL reads:** Query data directly via DAL functions in Server Components rather than calling internal Route Handlers over HTTP. Use Route Handlers (`app/api/**/route.ts`) for webhooks, external consumers, and client-initiated mutations/fetches where Server Actions do not fit.
- **Parallelize & deduplicate:** Use `Promise.all` for independent fetches and React `cache()` for per-request deduplication across layouts and pages.
- **Resilient boundaries:** Provide `loading.tsx` / `<Suspense>` fallbacks, `error.tsx` recovery boundaries, `not-found.tsx` handlers, and accessible pending/error feedback on forms (`useActionState` / `useFormStatus`).
- **External resilience:** Validate all external inputs with schema validation (e.g., Zod), enforce `AbortSignal.timeout()` on outbound HTTP calls, and handle rate limits and transient failures gracefully.

For resilience checklists and validation patterns, read `references/resilience-and-validation.md`.

### 5. Optimize SEO, Accessibility, and Core Web Vitals

- **SEO:** Define static `metadata` or `generateMetadata` with canonical URLs, Open Graph, and Twitter cards; add `app/robots.ts`, `app/sitemap.ts`, and JSON-LD structured data where appropriate.
- **Accessibility:** Use semantic landmarks (`<header>`, `<main>`, `<nav>`), associated `<label>` elements, visible `:focus-visible` outlines, keyboard navigation, and `aria-live` announcements for dynamic status updates.
- **Assets & bundle budget:** Use `next/image` with explicit dimensions and `priority` (or `preload` per installed Next.js version) on the LCP image, `next/font` for zero-CLS typography, and `next/dynamic` for heavy below-the-fold client widgets.
- **Off-main-thread work:** Offload CPU-heavy tasks (e.g., client-side parsing, image processing, large dataset filtering) to Web Workers only when profiling shows main-thread blocking.

For detailed optimization checklists and measurement guidance, read `references/performance-seo-accessibility.md`.

### 6. Verify Before Concluding

1. Run the project's verification scripts (`typecheck`, `lint`, `test`, `build`).
2. Verify production build output (`next build`) to confirm static vs dynamic route classification and catch Cache Components prerender errors.
3. Audit auth/cache boundaries to ensure no user-specific data is cached without user-scoped cache keys or request-time isolation.
4. Never claim Core Web Vitals, bundle sizes, or accessibility scores are "optimized" without actual measurement output (Lighthouse, Next.js build analyzer, Playwright/axe, or RUM metrics).

## Gotchas

- **Reading `cookies()` or `headers()` inside `use cache`:** Request-time APIs cannot be called inside a `'use cache'` scope. Read session/request values outside the cached function and pass them in as serializable arguments (which automatically become part of the cache key).
- **Cross-user data leaks:** Caching a user-specific query with `'use cache'` without passing `userId` or `tenantId` as an argument serves one user's data to other users.
- **In-memory rate limiters in serverless/edge:** Process-local `Map` limiters reset across cold starts and instances; use distributed storage (e.g., Redis/KV) for multi-instance deployments.
- **Over-using `'use client'`:** Marking entire pages or layouts as `'use client'` defeats Cache Components, increases hydration JS, and exposes server-only code boundaries to accidental imports.
- **Unverified unstable flags:** Experimental Next.js 16 flags (such as `partialPrefetching`) can change across minor/patch releases; verify against `node_modules/next/dist/docs/` before adding them to `next.config.*`.
