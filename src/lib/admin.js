import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE, verifySession } from "@/lib/admin-session";

// For the admin's pages and routes (server only). The middleware already
// turns away anyone not signed in; each page and route asks again, so a
// gap in one never opens the other.

export async function isAdmin() {
  return verifySession((await cookies()).get(COOKIE)?.value);
}

// A route's guard: null if it may go on, else the answer to send. Changes
// come as JSON from this site's own pages only.
export async function guardAdmin(req, { change = false } = {}) {
  if (!(await verifySession(req.cookies.get(COOKIE)?.value))) {
    return NextResponse.json({ error: "You've been signed out. Sign in again." }, { status: 401 });
  }
  if (change) {
    const origin = req.headers.get("origin");
    let sameSite = !origin;
    if (origin) {
      try {
        sameSite = new URL(origin).host === (req.headers.get("x-forwarded-host") || req.headers.get("host"));
      } catch {
        sameSite = false;
      }
    }
    const json = (req.headers.get("content-type") || "").startsWith("application/json");
    if (!sameSite || !json) return NextResponse.json({ error: "Bad request" }, { status: 403 });
  }
  return null;
}
