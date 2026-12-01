# Authentication with cookie sessions

The starter implements stateless signed-JWT sessions. It is the smallest thing that is correct; swap in a database session or an auth library (Auth.js, Better Auth, an IdP) when you need server-side revocation or social login.

## Contents
1. Layers and what each is for
2. The cookie
3. Login, logout, rotation
4. Reading the user without breaking caching
5. Proxy vs DAL
6. Server Actions and Route Handlers
7. Stateless vs database sessions
8. Checklist

## 1. Layers

| File | Job | Why separate |
|---|---|---|
| `lib/session-token.ts` | sign/verify JWT, no cookies | `proxy.ts` has `req.cookies`, not `next/headers`; both can share it |
| `lib/session.ts` | create/delete/read the cookie | the only place that touches `cookies()` for the session |
| `lib/dal.ts` | `verifySession`, `getCurrentUser`, `requireRole` | one place where authorization happens, next to data |
| `proxy.ts` | optimistic redirect | fast UX, not a security boundary |
| `actions/auth.ts` | `login`, `logout` | validation and cookie writes |

## 2. The cookie

```ts
store.set(SESSION_COOKIE, token, {
  httpOnly: true, secure: isProd, sameSite: "lax", path: "/", maxAge: 60*60*24*7,
});
```
- `httpOnly`: JS cannot read it, so XSS cannot steal it directly.
- `Secure` + `__Host-` prefix: HTTPS only, no `Domain`, so a sibling subdomain cannot overwrite it. The prefix requires HTTPS, so use a plain name in dev.
- `SameSite=Lax`: not sent on cross-site POSTs, which blocks most CSRF. Use `strict` only if you accept that arriving from an external link looks signed out.
- Keep the payload minimal (id, role). JWTs are signed, not encrypted.
- `SESSION_SECRET` >= 32 random bytes (`openssl rand -base64 32`), never `NEXT_PUBLIC_`. Rotate by accepting two keys during a window.
- Cookies can be set only in Server Actions and Route Handlers. Setting one during render throws.

## 3. Login, logout, rotation

- Validate with zod, return `{ errors }` for expected failures. Return one generic message for unknown email and wrong password.
- Create a new session at login (prevents fixation). Redirect after, outside any `try/catch` because `redirect()` throws.
- Validate the `next` parameter as a same-site path (`lib/redirect.ts`), otherwise it is an open redirect.
- Throttle login attempts per IP and per account at the edge or in the user store; this skill does not implement rate limiting.
- Logout deletes the cookie. With stateless JWTs this does not revoke a stolen token; use a short `exp` plus a server-side denylist or switch to database sessions if that matters.

## 4. Reading the user without breaking caching

`cookies()` is runtime data. Three safe ways:

1. In a component under `<Suspense>` (header menu, greeting).
2. Inside `"use cache: private"` (`getCurrentUser`): cached in the browser, prefetchable, never stored on the server.
3. In a Server Action or Route Handler.

Never read it in a plain `"use cache"` scope. For user-specific *data*, resolve the user outside and call an unexported cached function with the id:

```ts
export async function getNotes() {
  const user = await getCurrentUser();
  return getNotesByUserId(user.id);   // "use cache" + cacheTag(`notes:${id}`)
}
```

## 5. Proxy vs DAL

The proxy runs before rendering and is good for "send logged-out visitors to /login". It is not enough: a matcher mistake skips it, and Server Function calls POST to the page URL and can be called directly. So every read of private data and every Server Action calls `verifySession()` / `getCurrentUser()` itself. Treat the proxy as UX and the DAL as security.

Do not do database or network lookups in the proxy; it runs on every matching request.

## 6. Server Actions and Route Handlers

Server Actions are public HTTP endpoints. Always: re-check the session, validate input with a schema, authorise against the resource (is this note *yours*?), return generic errors. Next compares `Origin` to `Host` for Actions, which gives CSRF protection; if you run behind a proxy that rewrites hosts, set `experimental.serverActions.allowedOrigins`.

Route Handlers (`app/api/**/route.ts`) get no automatic CSRF protection for non-GET methods. Require a custom header or check `Origin` for state-changing handlers that use cookies.

## 7. Stateless vs database sessions

| Need | Choose |
|---|---|
| Simple app, low risk, no revocation | signed JWT cookie (starter) |
| Force logout, list devices, revoke on password change | session id in cookie, row in DB/Redis; DAL looks it up (wrap in `cache()` per request) |
| Social login, MFA, orgs | an auth library or IdP; keep the DAL as your single entry point |

## 8. Checklist
- [ ] `SESSION_SECRET` set in every environment, not committed
- [ ] cookie flags as above; `__Host-` in production
- [ ] DAL used in every page/Action that touches private data
- [ ] `next` redirect validated
- [ ] same error for unknown user and wrong password
- [ ] private pages `robots: { index: false }` and `Disallow` in robots.ts
- [ ] `Cache-Control: private, no-store` on authenticated Route Handler responses
