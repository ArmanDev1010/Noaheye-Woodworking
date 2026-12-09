import { revalidateTag, unstable_cache } from "next/cache";
import { DEFAULT_PRICES } from "@/lib/pricing/defaults";
import { checkPrices } from "@/lib/pricing/fields";
import { readSetting, writeSetting } from "@/lib/store";

// The price list the planner goes by: what Tigran saved at /admin/prices,
// or our starting estimates (lib/pricing/defaults) until he does. Server
// only.

const KEY = "prices";

// as saved, read fresh (the admin page): { prices, savedAt }
export async function readPrices() {
  const saved = await readSetting(KEY);
  return { prices: checkPrices(saved?.value, DEFAULT_PRICES).prices, savedAt: saved?.savedAt ?? null };
}

// for each price asked: kept between requests (5 minutes at most), and
// dropped on each save, on every server instance
const cached = unstable_cache(async () => (await readPrices()).prices, ["prices-v1"], { tags: [KEY], revalidate: 300 });

export async function getPrices() {
  try {
    return await cached();
  } catch (error) {
    // the database out of reach: the starting list, rather than no price
    console.error("[prices] couldn't read the saved prices", error);
    return DEFAULT_PRICES;
  }
}

// checks it, saves it and has the planner use it: { prices, savedAt, id }
// or { errors }
export async function savePrices(raw) {
  const current = (await readPrices()).prices;
  const { prices, errors } = checkPrices(raw, current);
  if (Object.keys(errors).length) return { errors };
  const { savedAt, id } = await writeSetting(KEY, prices);
  revalidateTag(KEY);
  return { prices, savedAt, id };
}
