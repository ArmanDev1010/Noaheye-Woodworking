import { NextResponse } from "next/server";
import { estimate } from "@/lib/pricing";

// The 3D planner's live price (lib/pricing): the cabinets as parts and the
// materials in, the range out. The rates stay here.
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const { low, high, count } = estimate(body);
  return NextResponse.json({ low, high, count }, { headers: { "Cache-Control": "no-store" } });
}
