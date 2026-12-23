import { revalidateTag, unstable_cache } from "next/cache";
import { DEFAULT_SHOP } from "@/lib/shop/defaults";
import { LAUNCHED } from "@/lib/seo";
import { checkShop } from "@/lib/shop/fields";
import PHOTOS from "@/lib/shop/photos.json";
import { readSetting, writeSetting } from "@/lib/store";

// The shop's catalog as the website shows it: what Tigran saved at
// /admin/shop, or our starting catalog (lib/shop/defaults) until he does.
// A save from before the catalog (12-22's prices alone, never made outside
// this computer) is read as the starting catalog. Server only.

const KEY = "shop";

const valueOf = (saved) => (saved && Array.isArray(saved.items) ? saved : DEFAULT_SHOP);

// The sample photos (made with an image model for the demo, lib/shop/
// defaults) leave at launch, from his saves too: a piece left without a
// photo shows its drawing.
const live = (shop) => (LAUNCHED ? { ...shop, items: shop.items.map((i) => ({ ...i, photos: i.photos.filter((p) => !p.sample) })) } : shop);

// The hero's two studio pictures (Shop/ShopHero, data/shop SHOP_HERO.side),
// brought in as "hero-1" and "hero-2" by npm run import-shop-photos:
// samples too, gone at launch. [{ n, src, w, h, sample }]
export const heroShots = () =>
  (PHOTOS.hero ?? []).filter((p) => !(p.sample && LAUNCHED)).map((p) => ({ n: p.n, src: `/images/shop/hero/${p.file}`, w: p.w, h: p.h, sample: p.sample === true }));

// as saved, read fresh (the admin page): { shop, savedAt }
export async function readShop() {
  const saved = await readSetting(KEY);
  const ok = saved && Array.isArray(saved.value?.items);
  return { shop: live(checkShop(valueOf(saved?.value)).shop), savedAt: ok ? saved.savedAt : null };
}

// kept between requests (an hour at most), dropped on each save. Keyed to
// the starting catalog too, as the projects are (lib/projects): the data
// cache outlives a deploy, so a changed starting catalog would wait out the
// hour.
const startKey = (() => {
  let h = 5381;
  for (const c of JSON.stringify(DEFAULT_SHOP)) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
  return (h >>> 0).toString(36);
})();
const cached = unstable_cache(async () => (await readShop()).shop, ["shop-v2", startKey], { tags: [KEY], revalidate: 3600 });

export async function getShop() {
  try {
    return await cached();
  } catch (error) {
    // the database out of reach: the starting catalog, rather than none
    console.error("[shop] couldn't read the saved catalog", error);
    return live(checkShop(DEFAULT_SHOP).shop);
  }
}

export const startingShop = () => checkShop(DEFAULT_SHOP).shop;

// checks it, saves it and has the pages use it: { shop, savedAt, id } or
// { errors }
export async function saveShop(raw, { projects = null } = {}) {
  const { shop, errors } = checkShop(raw, { projects });
  if (Object.keys(errors).length) return { errors };
  const { savedAt, id } = await writeSetting(KEY, shop);
  revalidateTag(KEY);
  return { shop, savedAt, id };
}

// an earlier save, made whole (the admin's versions)
export const shopFrom = (value) => checkShop(valueOf(value)).shop;
