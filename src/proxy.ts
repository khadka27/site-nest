import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "sitenest-default-ultra-secure-key-32-chars-minimum!!"
);

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * 1. /api routes (unless custom routing needed)
     * 2. /_next (Next.js internals)
     * 3. /_static (inside /public)
     * 4. all root files inside /public (e.g. /favicon.ico)
     */
    "/((?!api/|_next/|_static/|[\\w-]+\\.\\w+).*)",
  ],
};

export async function proxy(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") || "";

  // Extract base domain (strip protocol, port, and leading www.)
  const currentHost = hostname.replace(/:\d+$/, "").toLowerCase();
  const baseDomain = (process.env.BASE_DOMAIN || "topsupplementsonline.com")
    .replace(/^https?:\/\//, "")
    .replace(/:\d+$/, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "")
    .toLowerCase();
  const websiteBaseDomain = (process.env.WEBSITE_BASE_DOMAIN || "")
    .replace(/^https?:\/\//, "")
    .replace(/:\d+$/, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "")
    .toLowerCase();

  // Subdomain detection
  let subdomain: string | null = null;

  if (currentHost.endsWith(`.${baseDomain}`)) {
    const candidate = currentHost.slice(0, -(`.${baseDomain}`.length));
    if (candidate && !["www", "admin", "api", "app"].includes(candidate)) {
      subdomain = candidate;
    }
  } else if (websiteBaseDomain && currentHost.endsWith(`.${websiteBaseDomain}`)) {
    const candidate = currentHost.slice(0, -(`.${websiteBaseDomain}`.length));
    if (candidate) {
      subdomain = candidate;
    }
  }

  // If subdomain is detected, rewrite to static site serving route /s/[subdomain]/...
  if (subdomain) {
    const path = url.pathname === "/" ? "" : url.pathname;
    return NextResponse.rewrite(new URL(`/s/${subdomain}${path}`, req.url));
  }

  const token = req.cookies.get("sitenest_token")?.value;
  const isDashboard = url.pathname.startsWith("/dashboard");
  const isAdminPath = url.pathname.startsWith("/admin");

  // Decode JWT to check if user has admin privileges
  let userIsAdmin = false;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      if (payload && (payload.role === "ADMIN" || payload.role === "SUPER_ADMIN")) {
        userIsAdmin = true;
      }
    } catch {
      // Invalid or expired token
    }
  }

  // Admin cannot access public pages like Home (/), Products, About, Contact
  // Redirect logged-in admins straight to the Admin Control Center (/admin)
  const isPublicPage =
    url.pathname === "/" ||
    url.pathname === "/products" ||
    url.pathname.startsWith("/products/") ||
    url.pathname === "/articles" ||
    url.pathname.startsWith("/articles/") ||
    url.pathname === "/ingredients" ||
    url.pathname.startsWith("/ingredients/") ||
    url.pathname === "/authors" ||
    url.pathname.startsWith("/authors/") ||
    url.pathname === "/about" ||
    url.pathname === "/contact" ||
    url.pathname === "/pricing" ||
    url.pathname === "/faq" ||
    url.pathname === "/sites" ||
    url.pathname.startsWith("/sites/") ||
    url.pathname === "/login" ||
    url.pathname === "/register";

  if (userIsAdmin && isPublicPage) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }

  // Path-based auth guards for dashboard and admin
  if ((isDashboard || isAdminPath) && !token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", url.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}