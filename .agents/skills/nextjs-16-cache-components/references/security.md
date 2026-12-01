# Security

## Contents
1. Headers
2. Content-Security-Policy: pick one approach
3. Environment variables and secrets
4. Server Actions and Route Handlers
5. XSS, redirects, SSRF
6. Dependencies and deployment

## 1. Headers

`next.config.ts` `headers()` in the starter sets: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (deny camera/mic/geo by default), `X-Frame-Options: DENY` (or CSP `frame-ancestors`), `Strict-Transport-Security` (only once HTTPS is permanent; preload is a one-way door). `poweredByHeader: false`.

## 2. Content-Security-Policy: pick one approach

CSP interacts with caching, so choose deliberately:

| Approach | How | Trade-off |
|---|---|---|
| **Nonce** (strict) | generate a per-request nonce in `proxy.ts`, set `Content-Security-Policy` and `x-nonce` | Every page becomes dynamic: nonces cannot be baked into a static shell, so you lose most of the static-shell benefit. Use only when a strict CSP is a requirement. |
| **Hash/SRI** (experimental) | `experimental.sri` adds integrity hashes to scripts at build | Keeps static output; policy limited to `'self'` + hashes; inline scripts need hashes. |
| **Static allow-list** (default recommendation) | CSP header in config with `script-src 'self' 'unsafe-inline'` plus known origins; `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, `form-action 'self'` | Keeps the shell static and CDN-cacheable; weaker XSS mitigation than nonces but still blocks injection of foreign origins and plugins. |

Start with `Content-Security-Policy-Report-Only` and fix violations before enforcing. Tell the user which approach you picked and why; it is a product decision, not a default to hide.

## 3. Environment variables and secrets

- Only `NEXT_PUBLIC_*` reaches the browser, inlined at build time. Never use that prefix for secrets, API keys, or internal URLs.
- Read secrets in `server-only` modules. `import "server-only"` turns an accidental client import into a build error.
- Validate env at startup with zod (`lib/env.ts`) so a missing secret fails fast, not mid-request.
- `.env*` files in `.gitignore` (except `.env.example`). Different `SESSION_SECRET` per environment.
- Do not pass secrets as props from Server to Client Components, and do not close over them in `"use cache"` functions (closed-over values become cache keys and are stored).

## 4. Server Actions and Route Handlers

Treat each as a public endpoint: authenticate, authorise the specific resource, validate with a schema, rate-limit, return generic errors, and log details server-side. Action IDs are unguessable and unused ones are removed from the bundle, but never rely on that for security. Bound request body size (`experimental.serverActions.bodySizeLimit`, default 1 MB) and upload sizes.

## 5. XSS, redirects, SSRF

- React escapes by default; the risks are `dangerouslySetInnerHTML` (sanitise with DOMPurify on trusted pipelines or avoid), JSON-LD (escape `<`), `href={userInput}` (reject `javascript:`; allow `http(s)`, `mailto`), and markdown renderers (disable raw HTML or sanitise).
- Open redirects: only same-site relative paths (`lib/redirect.ts`).
- SSRF: if the server fetches a user-supplied URL, allow-list hosts, block private IP ranges, and set a timeout. `next/image` `remotePatterns` is an allow-list; keep it narrow.
- Uploads: validate type by content, size-limit, store outside the web root, serve with `Content-Disposition` and a safe content type.

## 6. Dependencies and deployment

`pnpm audit`/Dependabot, lockfile committed, `--ignore-scripts` in CI where practical, pin the Node LTS version (`engines`), HTTPS only, restrict CORS on Route Handlers to known origins, and keep Next on a patched release (security fixes ship in patch versions).
