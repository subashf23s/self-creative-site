import "server-only";
import { cache } from "react";
import { cacheLife } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "./session";
import { findUserById } from "./users";

/**
 * Data Access Layer: every read of user data goes through here, so authorization is checked next to the
 * data instead of in layouts (layouts do not re-render on navigation and do not guard their children).
 */

/** Cheap check: only verifies the cookie. Memoized per render, but not across Actions/Route Handlers. */
export const verifySession = cache(async () => {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
});

/**
 * The signed-in user, narrowed to what the UI needs. Redirects to /login when there is no session.
 *
 * `use cache: private` is the one cache directive allowed to read cookies. The result lives in the
 * browser only, never on the server, and lets the framework prefetch authenticated UI. The redirect
 * throws instead of returning, so only a resolved user is cached.
 */
export async function getCurrentUser() {
  "use cache: private";
  cacheLife("minutes"); // stale must stay >= 30s or the scope drops out of prefetching

  const session = await getSession();
  if (!session) redirect("/login");
  const user = await findUserById(session.userId);
  if (!user) redirect("/login");
  return { id: user.id, name: user.name, role: user.role };
}

/** Same as getCurrentUser, but returns null for visitors. Use it for UI that adapts (header menus). */
export async function getOptionalUser() {
  "use cache: private";
  cacheLife("minutes");

  const session = await getSession();
  if (!session) return null;
  const user = await findUserById(session.userId);
  return user ? { id: user.id, name: user.name, role: user.role } : null;
}

/** Throws a redirect unless the user has the role. Call in Server Actions and Route Handlers too. */
export async function requireRole(role: "admin") {
  const session = await verifySession();
  if (session.role !== role) redirect("/");
  return session;
}
