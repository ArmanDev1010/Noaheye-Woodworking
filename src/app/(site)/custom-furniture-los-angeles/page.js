import CabinetCards from "@/components/Cabinets/CabinetCards";
import CustomBanner from "@/components/Shop/CustomBanner";
import ShopBrowser from "@/components/Shop/ShopBrowser";
import ShopHero from "@/components/Shop/ShopHero";
import ShopPerks from "@/components/Shop/ShopPerks";
import ShopRooms from "@/components/Shop/ShopRooms";
import ShopProjects from "@/components/Shop/ShopProjects";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { SHOP_HERO, SHOP_PROJECTS, piecesLine } from "@/data/shop";
import { KINDS } from "@/lib/cabinets/catalog";
import { shownCabinets } from "@/lib/cabinets/server";
import { getProjects } from "@/lib/projects";
import { getShop } from "@/lib/shop";
import { SHOP_PATH, itemPath, shownItems } from "@/lib/shop/fields";
import { JsonLd, buildBreadcrumbSchema, buildItemListSchema, buildPageMetadata } from "@/lib/seo";

// The shop (Tigran's email, point 6, 12-22), at the words people search
// ("custom furniture in los angeles": /custom-furniture-los-angeles/<piece>;
// /shop redirects). Since 12-23 a store of its own (the user: "this page I
// think should not follow the rest of the page… it has its own section and
// where we work… should of course have the feel of the site but also feel
// like a e-commerce store", after Size?, Bucherer, Nixon and Mr Porter):
//   the hero, his long black cabinet with the words on the wall over it,
//   its wall cleaned so the cabinet shows (ShopHero);
//   what every order comes with, in a strip (ShopPerks);
//   shop by room: his kinds, each its first piece (ShopRooms);
//   every piece, with a chip per kind and an order by price (ShopBrowser),
//   "Design your own" a tile two cards wide in its second row (CustomTile);
//   the wide banner for a piece of their own, edge to edge (CustomBanner);
//   three of his projects and the way to the rest (ShopProjects); then
//   the footer.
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

// the projects shown on the shop's page: his three (SHOP_PROJECTS), each
// with its photo; one hidden gives its place to the next project shown
async function shopProjects() {
  const all = await getProjects();
  const list = SHOP_PROJECTS.map((s) => {
    const p = all.find((x) => x.slug === s.slug);
    return p && { slug: p.slug, title: p.title, place: p.place, year: p.year, photo: p.photos[s.photo] ?? p.photos[0], focus: s.focus };
  }).filter(Boolean);
  for (const p of all) {
    if (list.length >= SHOP_PROJECTS.length) break;
    if (!list.some((x) => x.slug === p.slug)) list.push({ slug: p.slug, title: p.title, place: p.place, year: p.year, photo: p.photos[0] });
  }
  return list;
}

export default async function ShopPage() {
  const shop = await getShop();
  const items = shownItems(shop);
  // the cabinets (12-25), sent without their price tables: a card needs only "from"
  const cabinets = shownCabinets().map(({ table, ...c }) => c);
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

      <ShopHero pieces={piecesLine(items, 4)} />
      <ShopPerks />

      {cabinets.length > 0 && (
        <section id="cabinets" className={`${EDGE} scroll-mt-[76px] bg-paper pt-14 700:scroll-mt-[84px] 700:pt-16 1080:scroll-mt-[92px] 1080:pt-20`} aria-labelledby="cabinets-title">
          <div className={WRAP}>
            <h2 id="cabinets-title" className="pointer-events-none font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.012em] text-ink 700:text-[38px] 1440:text-[44px]">
              Cabinets
            </h2>
            <div className="mt-6 700:mt-8">
              <CabinetCards cabinets={cabinets} kinds={KINDS} />
            </div>
          </div>
        </section>
      )}

      {rooms.length > 1 && (
        <section className={`${EDGE} bg-paper pt-14 700:pt-16 1080:pt-20`} aria-labelledby="rooms-title">
          <div className={WRAP}>
            <h2 id="rooms-title" className="pointer-events-none font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.012em] text-ink 700:text-[38px] 1440:text-[44px]">
              Shop by room
            </h2>
            <div className="mt-6 700:mt-8">
              <ShopRooms rooms={rooms} />
            </div>
          </div>
        </section>
      )}

      <section id="pieces" className={`${EDGE} scroll-mt-[76px] bg-paper pb-16 pt-[72px] 700:scroll-mt-[84px] 700:pb-20 700:pt-[84px] 1080:scroll-mt-[92px] 1080:pb-24 1080:pt-[100px]`} aria-labelledby="pieces-title">
        <div className={WRAP}>
          <h2 id="pieces-title" className="pointer-events-none font-title text-[30px] font-[450] leading-[1.1] tracking-[-0.012em] text-ink 700:text-[38px] 1440:text-[44px]">
            Every piece
          </h2>
          <div className="mt-6 700:mt-8">
            <ShopBrowser items={items} categories={shop.categories} />
          </div>
        </div>
      </section>

      <CustomBanner />
      <ShopProjects projects={await shopProjects()} />
    </>
  );
}
