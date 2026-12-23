import { NextResponse } from "next/server";

// Custom domain host. Set NEXT_PUBLIC_SITE_URL to enable the production
// redirect from *.vercel.app to the dedicated domain.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
let CUSTOM_HOST = "";
try {
  CUSTOM_HOST = SITE_URL ? new URL(SITE_URL).host : "";
} catch {
  CUSTOM_HOST = "";
}

// Paths that must use a single lower-case URL form.
const LOWERCASE_PREFIXES = ["/loksabha_result_2024/", "/bihar-election-2025/", "/politician/"];

// Filter-style tools (Phase 7) get noindex on query-string states.
const FILTER_PREFIXES = ["/explorer", "/compare", "/maps", "/tools"];

export function middleware(request) {
  const { nextUrl } = request;
  const host = (request.headers.get("host") || "").toLowerCase();

  // 1. Permanent redirect from the legacy vercel.app host to the custom domain.
  if (CUSTOM_HOST && host !== CUSTOM_HOST && host.endsWith(".vercel.app")) {
    const target = new URL(nextUrl.pathname + nextUrl.search, SITE_URL);
    return NextResponse.redirect(target, 301);
  }

  // 2. Permanent redirect for duplicate casing of dynamic slugs.
  const { pathname, search } = nextUrl;
  const needsLowercase = LOWERCASE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (needsLowercase) {
    const lower = pathname.toLowerCase();
    if (lower !== pathname) {
      const target = new URL(lower + search, nextUrl.origin);
      return NextResponse.redirect(target, 301);
    }
  }

  // 3. Filter parameters must not create indexable duplicate pages.
  const isFilterRoute = FILTER_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isFilterRoute && nextUrl.searchParams.toString().length > 0) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, follow");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|xml|txt|webp)$).*)"],
};
