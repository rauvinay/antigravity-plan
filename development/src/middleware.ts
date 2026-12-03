/**
 * WebServicers — Next.js Middleware
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 2.1
 *
 * Security fix S1: NEVER mark /api/admin* as public.
 * All /api/admin routes require requireAuth(["ADMIN", "STAFF"]) + requirePermission().
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/me",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/auth/2fa",
  "/api/auth/oauth",
  "/api/services",
  "/api/modules/public",
  "/api/crm/leads",
  "/api/payments/webhook",
  "/api/health",
  "/api/install",
  "/api/payment-gateways",
  "/api/kb",
];

const ADMIN_API_PREFIX = "/api/admin";

// Legacy service URL redirects (doc 02 Section 2.3)
const LEGACY_SERVICE_REDIRECTS: Record<string, string> = {
  "/website": "/services/website",
  "/website-design": "/services/website-design",
  "/seo": "/services/seo",
  "/google-my-business": "/services/google-my-business",
  "/google-search-ads": "/services/google-search-ads",
  "/google-shopping-ads": "/services/google-shopping-ads",
  "/facebook-ads": "/services/facebook-ads",
  "/instagram-ads": "/services/instagram-ads",
  "/youtube-ads": "/services/youtube-ads",
  "/tiktok-marketing": "/services/tiktok-marketing",
  "/linkedin-marketing": "/services/linkedin-marketing",
  "/android-marketing": "/services/android-marketing",
  "/marketing-analytics": "/services/marketing-analytics",
  "/social-media-marketing": "/services/social-media-marketing",
  "/pages/social-media-marketing-services": "/services/social-media-marketing",
};

/**
 * Middleware: enforce security rules on incoming requests.
 * - /api/admin* is NEVER public (Security fix S1)
 * - Public routes bypass auth
 * - Everything else requires a valid session
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Security fix S1: Never mark /api/admin as public
  if (pathname.startsWith(ADMIN_API_PREFIX)) {
    // Let the route handler enforce requireAuth + requirePermission
    // Middleware does NOT short-circuit admin APIs
    return NextResponse.next();
  }

  // Public routes bypass auth
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  if (isPublic) {
    return NextResponse.next();
  }

  // For non-public, non-admin API routes, require auth (enforced in route handler)
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Legacy service URL redirects (301 permanent)
  const legacyTarget = LEGACY_SERVICE_REDIRECTS[pathname];
  if (legacyTarget) {
    return NextResponse.redirect(new URL(legacyTarget, request.url), 301);
  }

  // For page routes, redirect unauthenticated users to /login for protected pages
  const protectedPagePrefixes = ["/dashboard", "/admin"];
  const isProtectedPage = protectedPagePrefixes.some((p) => pathname.startsWith(p));
  if (isProtectedPage) {
    const token = request.cookies.get("ws_session")?.value;
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public|.*\\..*$).*)"],
};
