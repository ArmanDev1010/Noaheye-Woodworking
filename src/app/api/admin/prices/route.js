import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin";
import { savePrices } from "@/lib/prices";
import { DEFAULT_PRICES } from "@/lib/pricing/defaults";
import { checkPrices } from "@/lib/pricing/fields";
import { listVersions, NoStore, readVersion } from "@/lib/store";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

// GET ?version=12: an earlier save, to load into the page and save again
export async function GET(req) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const id = Number(req.nextUrl.searchParams.get("version"));
  const value = await readVersion("prices", id);
  if (!value) return NextResponse.json({ error: "That version isn't there anymore." }, { status: 404 });
  return NextResponse.json({ prices: checkPrices(value, DEFAULT_PRICES).prices }, { headers: NO_STORE });
}

// PUT { prices }: saves them; the planner uses them from the next price on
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
    const saved = await savePrices(body?.prices);
    if (saved.errors) return NextResponse.json({ error: "Some prices need fixing.", errors: saved.errors }, { status: 400 });
    return NextResponse.json({ ...saved, versions: await listVersions("prices") }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof NoStore) return NextResponse.json({ error: error.message }, { status: 503 });
    console.error("[admin/prices] save failed", error);
    return NextResponse.json({ error: "The prices couldn't be saved. Try again in a moment." }, { status: 500 });
  }
}
