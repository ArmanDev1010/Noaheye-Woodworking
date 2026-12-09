import { NextResponse } from "next/server";
import { adminConfigured, COOKIE, cookieOptions, createSession, passwordMatches } from "@/lib/admin-session";

// The admin's sign-in (lib/admin-session). Five wrong passwords from one
// address wait a minute (on this server instance; the password itself is
// what keeps it safe: a long one).
const tries = new Map();
const MAX = 5;
const WAIT_MS = 60_000;

export async function POST(req) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "The admin isn't set up on this server yet: it needs ADMIN_PASSWORD." }, { status: 503 });
  }
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  const now = Date.now();
  const t = tries.get(ip);
  if (t && t.until > now) {
    return NextResponse.json({ error: "Too many tries. Wait a minute and try again." }, { status: 429 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (!(await passwordMatches(body?.password))) {
    const n = (t?.n ?? 0) + 1;
    tries.set(ip, n >= MAX ? { n: 0, until: now + WAIT_MS } : { n, until: 0 });
    if (tries.size > 1000) tries.clear();
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ error: "That password isn't right." }, { status: 401 });
  }
  tries.delete(ip);
  const { value, maxAge } = await createSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, value, cookieOptions(req, maxAge));
  return res;
}
