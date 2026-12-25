import { NextResponse } from "next/server";
import { getShop } from "@/lib/shop";
import { shownCabinets } from "@/lib/cabinets/server";
import { shownItems } from "@/lib/shop/fields";

// The shop's pieces as its pages show them (their photos, sizes, colors,
// choices and prices: all public), for the saved pieces' list (Shop/
// SavedDialog), which prices each as it was picked.
export async function GET() {
  const items = shownItems(await getShop());
  // the cabinets (12-25), each with its price table: final prices only
  return NextResponse.json({ items, cabinets: shownCabinets() }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600" } });
}
