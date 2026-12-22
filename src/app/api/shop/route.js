import { NextResponse } from "next/server";
import { getShop } from "@/lib/shop";
import { shownItems } from "@/lib/shop/fields";

// The shop's pieces as its pages show them (their photos, sizes, colors,
// choices and prices: all public), for the saved pieces' list (Shop/
// SavedDialog), which prices each as it was picked.
export async function GET() {
  const items = shownItems(await getShop());
  return NextResponse.json({ items }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600" } });
}
