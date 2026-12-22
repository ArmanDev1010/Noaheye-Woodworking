import { revalidateTag, unstable_cache } from "next/cache";
import { DEFAULT_SHOP, checkShop } from "@/lib/shop/fields";
import { readSetting, writeSetting } from "@/lib/store";

// The shop's prices as the website shows them: what Tigran saved at
// /admin/shop, or our starting prices (lib/shop/fields) until he does.
// Server only.

const KEY = "shop";

// as saved, read fresh (the admin page): { shop, savedAt }
export async function readShop() {
  const saved = await readSetting(KEY);
  return { shop: checkShop(saved?.value, DEFAULT_SHOP).shop, savedAt: saved?.savedAt ?? null };
}

// kept between requests (an hour at most), dropped on each save
const cached = unstable_cache(async () => (await readShop()).shop, ["shop-v1"], { tags: [KEY], revalidate: 3600 });

export async function getShop() {
  try {
    return await cached();
  } catch (error) {
    // the database out of reach: the starting prices, rather than none
    console.error("[shop] couldn't read the saved prices", error);
    return DEFAULT_SHOP;
  }
}

// checks it, saves it and has the pages use it: { shop, savedAt, id } or
// { errors }
export async function saveShop(raw) {
  const current = (await readShop()).shop;
  const { shop, errors } = checkShop(raw, current);
  if (Object.keys(errors).length) return { errors };
  const { savedAt, id } = await writeSetting(KEY, shop);
  revalidateTag(KEY);
  return { shop, savedAt, id };
}
