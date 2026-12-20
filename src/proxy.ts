import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/auth/jwt";
import { lookupActiveRedirect } from "@/lib/seo/redirect-cache";
import { isKnownDetailPath } from "@/lib/seo/slug-cache";

const SKIP_REDIRECT_PREFIXES = [
  "/api",
  "/_next",
  "/admin",
  "/login",
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/llms-full.txt",
  "/rss.xml",
  "/opengraph-image",
  "/favicon.ico",
];

const STATIC_EXT_REGEX = /\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|txt|xml|woff2?)$/i;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 0. IndexNow key file, served at /<INDEXNOW_KEY>.txt so the key stays in an env var.
  const indexNowKey = process.env.INDEXNOW_KEY?.trim();
  if (indexNowKey && pathname === `/${indexNowKey}.txt`) {
    return new NextResponse(indexNowKey, { headers: { "content-type": "text/plain; charset=utf-8" } });
  }

  // 1. Protect /api/admin/* with strict Admin RBAC
  if (pathname.startsWith("/api/admin")) {
    const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
        { status: 401 }
      );
    }
    const user = await verifyAccessToken(token);
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Session expired or invalid." } },
        { status: 401 }
      );
    }
    if (user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Admin privileges required." } },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  // 2. Protect /admin/* pages with strict Admin RBAC
  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    const user = await verifyAccessToken(token);
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== "admin") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "forbidden");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 3. Evaluate cached 301/302 Redirects for public routes
  const shouldSkipRedirect =
    SKIP_REDIRECT_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    STATIC_EXT_REGEX.test(pathname);

  if (!shouldSkipRedirect) {
    const matched = await lookupActiveRedirect(pathname);
    if (matched) {
      const destination = matched.toPath.startsWith("http")
        ? new URL(matched.toPath)
        : new URL(matched.toPath, request.url);
      return NextResponse.redirect(destination, { status: matched.statusCode });
    }

    // 4. Unknown CMS slugs: rewrite to an unmatched path so the not-found page is sent with a real 404.
    if (!(await isKnownDetailPath(pathname))) {
      return NextResponse.rewrite(new URL("/__not-found", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
