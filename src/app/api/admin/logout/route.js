import { NextResponse } from "next/server";
import { COOKIE, cookieOptions } from "@/lib/admin-session";

export async function POST(req) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", cookieOptions(req, 0));
  return res;
}
