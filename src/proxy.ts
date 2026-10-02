import { NextResponse, type NextRequest } from "next/server";

/**
 * Route protection (Next.js 16: `middleware.ts` is now `proxy.ts`).
 *
 * IMPORTANT — Sanctum SPA auth spans two origins:
 *   FE  http://localhost:3000
 *   API http://localhost:8000
 * The httpOnly session cookie is set on the API origin, so this proxy cannot
 * read it. Enforcement therefore lives on the API (every request is authorised
 * server-side), and this proxy only performs an *optimistic* UX redirect using
 * a non-sensitive marker cookie the app sets after a successful login.
 *
 * Treat this file as a redirect optimisation, never as a security boundary.
 */

/** Marker cookie written by the auth flow after a successful login. */
const SESSION_MARKER = "jameja_session";

/** Route prefixes that require a staff session. */
const PROTECTED_PREFIXES = ["/pos", "/waiter", "/kitchen", "/admin"];

/** Auth screens — a logged-in staff member should skip these. */
const AUTH_PREFIXES = ["/auth/login", "/auth/pin", "/auth/outlet"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isAuthScreen = AUTH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  const hasSessionMarker = Boolean(request.cookies.get(SESSION_MARKER)?.value);

  if (isProtected && !hasSessionMarker) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (isAuthScreen && hasSessionMarker) {
    const url = request.nextUrl.clone();
    url.pathname = "/pos";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  /*
   * Run on everything except static assets, image optimisation, the API
   * rewrite path and files with an extension.
   */
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
