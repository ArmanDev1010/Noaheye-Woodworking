import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin";
import { NotAPhoto, savePhoto } from "@/lib/media";
import { NoStore } from "@/lib/store";

export const dynamic = "force-dynamic";

// POST { image: "data:image/jpeg;base64,…" }: a photo for a project (the
// editor makes it 2400px first, so it fits the host's 4.5 MB a request);
// made again here without its location (lib/media) → { src, w, h }
const MOST = 6 * 1024 * 1024;

export async function POST(req) {
  const denied = await guardAdmin(req, { change: true });
  if (denied) return denied;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(typeof body?.image === "string" ? body.image : "");
  if (!m) return NextResponse.json({ error: "This file isn't a photo we can read. Use a JPEG or PNG." }, { status: 400 });
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > MOST) return NextResponse.json({ error: "This photo is too large. Try a smaller one." }, { status: 413 });
  try {
    return NextResponse.json(await savePhoto(bytes), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof NotAPhoto) return NextResponse.json({ error: error.message }, { status: 400 });
    if (error instanceof NoStore) return NextResponse.json({ error: error.message }, { status: 503 });
    console.error("[admin/photos] save failed", error);
    return NextResponse.json({ error: "The photo couldn't be saved. Try again in a moment." }, { status: 500 });
  }
}
