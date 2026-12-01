import { NextResponse, type NextRequest } from "next/server";
import { readToken } from "@/lib/session-token";

/**
 * proxy.ts replaces middleware.ts in Next 16 and runs on the Node.js runtime.
 *
 * This is an OPTIMISTIC check: it only verifies the signed cookie, so signed-out visitors are bounced
 * before any page renders. It is not the security boundary. Real authorization lives in lib/dal.ts,
 * next to the data, because proxies can be bypassed by a misconfigured matcher and do not see
 * Server Function calls to other routes.
 */
const COOKIE = process.env.NODE_ENV === "production" ? "__Host-session" : "session";
const PROTECTED_PREFIXES = ["/dashboard"];
const AUTH_PAGES = ["/login"];

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const needsAuth = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isAuthPage = AUTH_PAGES.includes(pathname);
  if (!needsAuth && !isAuthPage) return NextResponse.next();

  const session = await readToken(req.cookies.get(COOKIE)?.value);

  if (needsAuth && !session) {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (isAuthPage && session) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  // Skip static assets, image optimizer output, metadata files and prefetch requests.
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
