import { NextResponse } from "next/server";
import { COOKIE, verifySession } from "@/lib/admin-session";

// The admin (/admin, /api/admin) only for whoever signed in (lib/admin-session);
// everyone else to its sign-in page. Its pages and routes check again.
export async function middleware(req) {
  const { pathname, search } = req.nextUrl;
  if (pathname === "/admin/login" || pathname === "/api/admin/login") return NextResponse.next();
  if (await verifySession(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "You've been signed out. Sign in again." }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = pathname === "/admin" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
