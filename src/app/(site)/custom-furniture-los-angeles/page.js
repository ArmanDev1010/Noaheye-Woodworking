import Areas from "@/components/Home/Areas";
import FAQ from "@/components/Home/FAQ";
import ShopBrowser from "@/components/Shop/ShopBrowser";
import ShopHero from "@/components/Shop/ShopHero";
import ShopSteps from "@/components/Shop/ShopSteps";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { cityLinks } from "@/data/cityPages";
import { SHOP_HERO, piecesLine, shopFaqs } from "@/data/shop";
import { getShop } from "@/lib/shop";
import { SHOP_PATH, itemPath, shownItems } from "@/lib/shop/fields";
import { JsonLd, buildBreadcrumbSchema, buildFaqSchema, buildItemListSchema, buildPageMetadata } from "@/lib/seo";

// The shop (Tigran's email, point 6, 12-22): pieces we build all the time
// in set sizes, priced, ordered from their pages. At the words people
// search since the user's review, point 4 ("custom furniture in los
// angeles"): /custom-furniture-los-angeles/<piece> (/shop redirects).
//   the hero, his long black cabinet with the words on the wall over it;
//   every piece at once, with its lowest price, and what isn't there;
//     a chip per kind to show only those (ShopBrowser);
//   how an order goes;
//   its questions;
//   where we deliver (the homepage's Areas).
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

export default async function ShopPage() {
  const shop = await getShop();
  const items = shownItems(shop);
  const faqs = shopFaqs({ items });
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "" },
          { name: "Shop", path: SHOP_PATH },
        ])}
      />
      <JsonLd data={buildItemListSchema(items.map((i) => ({ name: i.name, path: itemPath(i) })))} />
      <JsonLd data={buildFaqSchema(faqs)} />

      <ShopHero pieces={piecesLine(items)} />

      <section id="pieces" className={`${EDGE} ${SECTION} bg-paper`} aria-labelledby="pieces-title">
        <div className={WRAP}>
          <div className="grid gap-5 1080:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 1080:items-end 1080:gap-16">
            <div>
              <Eyebrow>The pieces</Eyebrow>
              <h2 id="pieces-title" className={`pointer-events-none mt-4 max-w-[14em] text-ink ${TITLE}`}>
                The pieces and their prices
              </h2>
            </div>
            <p className="pointer-events-none max-w-[32em] text-pretty text-[17px] leading-[1.6] text-muted 700:text-[18px] 1080:justify-self-end 1080:pb-1.5">
              Each in the sizes we build most, in white oak, walnut or paint, with flat, Shaker or handleless fronts. The price is for the piece made, delivered and set in place.
            </p>
          </div>
          <div className="mt-10 700:mt-12">
            <ShopBrowser items={items} categories={shop.categories} />
          </div>
        </div>
      </section>

      <ShopSteps />
      <FAQ faqs={faqs} room="other" title="What people ask about the shop" />
      <Areas links={cityLinks()} />
    </>
  );
}
