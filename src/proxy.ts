import { NextResponse, type NextRequest } from "next/server";

/**
 * Route protection & Role-Based Access Control (Next.js 16: `proxy.ts`).
 *
 * IMPORTANT — Sanctum SPA auth spans two origins:
 *   FE  http://localhost:3000
 *   API http://localhost:8000
 * The httpOnly session cookie is set on the API origin, so this proxy cannot
 * read it. Enforcement therefore lives on the API (every request is authorised
 * server-side), and this proxy performs an optimistic UX redirect and client-side
 * role guard using non-sensitive marker cookies.
 */

/** Marker cookies written by the auth flow after a successful login. */
const SESSION_MARKER = "jameja_session";
const ROLE_COOKIE = "jameja_role";

/** Route prefixes that require a staff session. */
const PROTECTED_PREFIXES = ["/pos", "/waiter", "/kitchen", "/bar", "/admin", "/supervisor"];

/** Auth screens — a logged-in staff member should skip these unless explicitly resetting. */
const AUTH_PREFIXES = ["/auth/login", "/auth/pin"];

export function getRoleHome(role?: string): string {
  switch (role) {
    case "admin":
    case "owner":
      return "/admin";
    case "waiter":
    case "kasir":
      return "/pos"; // Kasir & Waiter berbagi rute operasional bersama
    case "kitchen":
      return "/kitchen";
    case "bar":
      return "/bar";
    case "supervisor":
      return "/supervisor";
    default:
      return "/pos";
  }
}

/**
 * Mengecek apakah role tertentu memiliki izin membuka prefix rute yang diminta.
 *
 * Matriks Hak Akses:
 * - Admin & Owner : Akses penuh ke seluruh halaman
 * - Supervisor    : Akses ke operasional (/supervisor, /pos, /waiter, /kitchen) dan modul admin
 * - Kasir & Waiter: Akses operasional harian (/pos, /waiter, /kitchen) dan modul admin
 * - Kitchen & Bar : Akses operasional KDS (/kitchen) serta pemantauan denah meja & pesanan (/pos)
 */
function isRoleAllowed(role: string | undefined, pathname: string): boolean {
  // Di mode development, jika role belum diset di marker cookie, fallback ke admin agar navigasi dev lancar.
  // Di non-dev (production/staging), role yang kosong tidak pernah dianggap admin.
  const effectiveRole = role || (process.env.NODE_ENV === "development" ? "admin" : undefined);
  if (!effectiveRole) {
    return false;
  }

  // Admin & Owner punya akses penuh
  if (effectiveRole === "admin" || effectiveRole === "owner") {
    return true;
  }

  // Rute operasional harian (/pos, /kitchen, /waiter) dapat diakses bebas antar staf
  // agar kasir dapat memantau KDS dan staf dapur/waiter dapat melihat status pesanan & denah meja
  if (
    pathname.startsWith("/pos") ||
    pathname.startsWith("/kitchen") ||
    pathname.startsWith("/bar") ||
    pathname.startsWith("/waiter")
  ) {
    return true;
  }

  // Cek akses /supervisor (supervisor, admin, owner)
  if (pathname.startsWith("/supervisor")) {
    return effectiveRole === "supervisor";
  }

  // Cek akses /admin (khusus owner, admin, supervisor)
  if (pathname.startsWith("/admin")) {
    return effectiveRole === "admin" || effectiveRole === "owner" || effectiveRole === "supervisor";
  }

  return true;
}

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;

  // Dukungan reset sesi instan: alihkan ke /auth/logout agar token API, storage, dan cookie dicabut penuh.
  if (searchParams.has("reset") || searchParams.has("logout")) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/logout";
    url.search = "";
    const response = NextResponse.redirect(url);
    response.cookies.delete(SESSION_MARKER);
    response.cookies.delete(ROLE_COOKIE);
    return response;
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isAuthScreen = AUTH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  const hasSessionMarker = Boolean(request.cookies.get(SESSION_MARKER)?.value);
  const currentRole = request.cookies.get(ROLE_COOKIE)?.value;

  // 1. Belum login mencoba akses halaman yang dilindungi
  if (isProtected && !hasSessionMarker) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  // 2. Sudah login mencoba buka layar login kembali
  if (isAuthScreen && hasSessionMarker) {
    const url = request.nextUrl.clone();
    url.pathname = getRoleHome(currentRole);
    url.search = "";
    return NextResponse.redirect(url);
  }

  // 3. PENJAGA HAK AKSES ROLE (RBAC Guard):
  // Jika sudah login dan mengakses halaman yang dilindungi, pastikan rolenya berhak!
  if (isProtected && hasSessionMarker && !isRoleAllowed(currentRole, pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = getRoleHome(currentRole);
    url.search = "";
    url.searchParams.set("denied", "true");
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
