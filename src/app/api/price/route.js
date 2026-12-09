import { NextResponse } from "next/server";
import { getPrices } from "@/lib/prices";
import { estimate } from "@/lib/pricing/estimate";
import { publicChoices } from "@/lib/pricing/fields";

// The 3D planner's live price: the cabinets as parts and the materials in,
// the range out (lib/pricing/estimate, with the list saved at /admin/prices).
// The rates stay here: GET gives only the materials offered (names, lines,
// the ones to start on), POST only the range.

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  return NextResponse.json(publicChoices(await getPrices()), { headers: NO_STORE });
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const { low, high, count, box, doors } = estimate(body, await getPrices());
  return NextResponse.json({ low, high, count, box, doors }, { headers: NO_STORE });
}
