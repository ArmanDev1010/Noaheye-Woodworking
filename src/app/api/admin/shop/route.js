import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin";
import { readProjects } from "@/lib/projects";
import { saveShop, shopFrom } from "@/lib/shop";
import { listVersions, NoStore, readVersion } from "@/lib/store";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

// GET ?version=12: an earlier save, to load into the page and save again
export async function GET(req) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const id = Number(req.nextUrl.searchParams.get("version"));
  const value = await readVersion("shop", id);
  if (!value) return NextResponse.json({ error: "That version isn't there anymore." }, { status: 404 });
  return NextResponse.json({ shop: shopFrom(value) }, { headers: NO_STORE });
}

// PUT { shop }: saves the catalog; the shop's pages show it from then on
export async function PUT(req) {
  const denied = await guardAdmin(req, { change: true });
  if (denied) return denied;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  try {
    const projects = (await readProjects()).projects.map((p) => p.id);
    const saved = await saveShop(body?.shop, { projects });
    if (saved.errors) return NextResponse.json({ error: "Some pieces need fixing: they're marked in red.", errors: saved.errors }, { status: 400 });
    return NextResponse.json({ ...saved, versions: await listVersions("shop") }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof NoStore) return NextResponse.json({ error: error.message }, { status: 503 });
    console.error("[admin/shop] save failed", error);
    return NextResponse.json({ error: "The shop couldn't be saved. Try again in a moment." }, { status: 500 });
  }
}
