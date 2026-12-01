import "server-only";
import { cookies } from "next/headers";
import { readToken, signToken, SESSION_MAX_AGE_SECONDS, type SessionPayload } from "./session-token";

/**
 * The `__Host-` prefix makes browsers require Secure + Path=/ and reject a Domain attribute, so a
 * sibling subdomain cannot overwrite the cookie. It needs HTTPS, so development uses a plain name.
 */
export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-session" : "session";

/** Cookies can only be written in Server Actions and Route Handlers, never while rendering. */
export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await signToken(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true, // not readable from JavaScript, limits XSS impact
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // sent on top-level navigations, withheld on cross-site subrequests (CSRF)
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function deleteSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/**
 * Reads and verifies the session cookie. Runtime data: call it only inside a <Suspense> boundary, a
 * "use cache: private" scope, a Server Action or a Route Handler.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return readToken(store.get(SESSION_COOKIE)?.value);
}
