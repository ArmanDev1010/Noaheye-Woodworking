import ShopBanner from "@/components/Shop/ShopBanner";
import ShopBrowser from "@/components/Shop/ShopBrowser";
import ShopHero from "@/components/Shop/ShopHero";
import ShopPerks from "@/components/Shop/ShopPerks";
import ShopRooms from "@/components/Shop/ShopRooms";
import ShopStories from "@/components/Shop/ShopStories";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { SHOP_HERO, piecesLine } from "@/data/shop";
import { getShop, heroShots } from "@/lib/shop";
import { SHOP_PATH, itemPath, shownItems } from "@/lib/shop/fields";
import { JsonLd, buildBreadcrumbSchema, buildItemListSchema, buildPageMetadata } from "@/lib/seo";

// The shop (Tigran's email, point 6, 12-22), at the words people search
// ("custom furniture in los angeles": /custom-furniture-los-angeles/<piece>;
// /shop redirects). Since 12-23 a store of its own (the user: "this page I
// think should not follow the rest of the page… it has its own section and
// where we work… should of course have the feel of the site but also feel
// like a e-commerce store", after Size?, Bucherer, Nixon and Mr Porter):
//   the hero, his long black cabinet with the words on the wall over it,
//   two studio pictures of the shop's pieces beside it (heroSide);
//   what every order comes with, in a strip (ShopPerks);
//   shop by room: his kinds, each its first piece (ShopRooms);
//   every piece, with a chip per kind and an order by price (ShopBrowser);
//   three pieces beside the jobs they're drawn from (ShopStories);
//   the banner for another size (ShopBanner); then the footer.
// No questions and no map: the site's sections stay on the site's pages.
// Static, made again within the hour after he changes the catalog.
export const revalidate = 3600;

const TITLE_TAG = "Custom Furniture in Los Angeles, Made to Order | Noaheye";
// the pieces by name when they fit Google's 160 characters
const descriptionOf = (items) => {
  const list = piecesLine(items).toLowerCase();
  const tries = items.length
    ? [`Custom furniture built in our Los Angeles shop: ${list}. Your size and finish, prices shown, delivery included.`, `Custom furniture built in our Los Angeles shop: ${list}. Your size and finish, delivery included.`]
    : [];
  return tries.find((t) => t.length <= 160) ?? "Custom furniture made to order in our Los Angeles shop, in your size, wood or paint. Prices shown as you pick, delivery included.";
};

export async function generateMetadata() {
  const items = shownItems(await getShop());
  const meta = buildPageMetadata({ title: TITLE_TAG, description: descriptionOf(items), path: SHOP_PATH, image: SHOP_HERO.src });
  return {
    ...meta,
    title: { absolute: TITLE_TAG },
    openGraph: { ...meta.openGraph, title: TITLE_TAG, images: [{ url: SHOP_HERO.src, alt: SHOP_HERO.alt }] },
    twitter: { ...meta.twitter, title: TITLE_TAG },
  };
}

// the hero's two pictures (data/shop SHOP_HERO.side): each with its piece
// and its studio picture once there is one; a piece he's taken out of the
// shop gives its place to the next one shown
function heroSide(items) {
  const shots = heroShots();
  const cells = SHOP_HERO.side
    .map((s) => ({ ...s, item: items.find((i) => i.id === s.item) ?? null }))
    .filter((s) => s.item)
    .map((s) => ({ ...s, photo: shots.find((p) => p.n === s.n) ?? null }));
  for (const item of items) {
    if (cells.length >= SHOP_HERO.side.length) break;
    if (!cells.some((c) => c.item.id === item.id)) cells.push({ n: 0, item, color: item.color, alt: "", photo: null });
  }
  return cells;
}

export default async function ShopPage() {
  const shop = await getShop();
  const items = shownItems(shop);
  const rooms = shop.categories.map((c) => ({ ...c, list: items.filter((i) => i.category === c.id) })).filter((c) => c.list.length).map((c) => ({ id: c.id, name: c.name, count: c.list.length, item: c.list[0] }));
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "" },
          { name: "Shop", path: SHOP_PATH },
        ])}
      />
      <JsonLd data={buildItemListSchema(items.map((i) => ({ name: i.name, path: itemPath(i) })))} />

      <ShopHero pieces={piecesLine(items, 4)} side={heroSide(items)} />
      <ShopPerks />

      {rooms.length > 1 && (
        <section className={`${EDGE} bg-paper pt-14 700:pt-16 1080:pt-20`} aria-labelledby="rooms-title">
          <div className={WRAP}>
            <h2 id="rooms-title" className="pointer-events-none font-title text-[26px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[32px] 1440:text-[36px]">
              Shop by room
            </h2>
            <div className="mt-6 700:mt-8">
              <ShopRooms rooms={rooms} />
            </div>
          </div>
        </section>
      )}

      <section id="pieces" className={`${EDGE} scroll-mt-[76px] bg-paper pb-16 pt-14 700:scroll-mt-[84px] 700:pb-20 700:pt-16 1080:scroll-mt-[92px] 1080:pb-24 1080:pt-20`} aria-labelledby="pieces-title">
        <div className={WRAP}>
          <div className="flex flex-col gap-2 700:flex-row 700:items-end 700:justify-between 700:gap-10">
            <h2 id="pieces-title" className="pointer-events-none font-title text-[26px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[32px] 1440:text-[36px]">
              Every piece
            </h2>
            <p className="pointer-events-none max-w-[34em] text-pretty text-[15px] leading-[1.55] text-muted 700:pb-1 700:text-right 700:text-[15.5px]">
              Priced made, delivered and set in place. Pick the size and the finish on its page.
            </p>
          </div>
          <div className="mt-6 700:mt-8">
            <ShopBrowser items={items} categories={shop.categories} />
          </div>
        </div>
      </section>

      <ShopStories items={items} />
      <ShopBanner />
    </>
  );
}
