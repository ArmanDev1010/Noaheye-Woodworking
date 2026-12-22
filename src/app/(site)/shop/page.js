import Areas from "@/components/Home/Areas";
import FAQ from "@/components/Home/FAQ";
import ShopCards from "@/components/Shop/ShopCards";
import ShopHero from "@/components/Shop/ShopHero";
import ShopSteps from "@/components/Shop/ShopSteps";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { cityLinks } from "@/data/cityPages";
import { SHOP_HERO, SHOP_PIECES, shopFaqs } from "@/data/shop";
import { getShop } from "@/lib/shop";
import { JsonLd, buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata } from "@/lib/seo";

// The shop (Tigran's email, point 6, 12-22): pieces we build all the time
// in set sizes, priced, ordered from their pages (/shop/<slug>).
//   the hero, his long black cabinet with the words on the wall over it;
//   every piece at once, with its lowest price, and what isn't there;
//   how an order goes;
//   its questions;
//   where we deliver (the homepage's Areas).
// Static, made again within the hour after he changes a price.
export const revalidate = 3600;

const TITLE_TAG = "Custom Nightstands, Desks & Vanities in LA | Noaheye";
const DESCRIPTION =
  "Nightstands, dressers, desks, floating vanities and media consoles built in our Los Angeles shop, in set sizes with the price shown and delivery included.";

export function generateMetadata() {
  const meta = buildPageMetadata({ title: TITLE_TAG, description: DESCRIPTION, path: "/shop", image: SHOP_HERO.src });
  return {
    ...meta,
    title: { absolute: TITLE_TAG },
    openGraph: { ...meta.openGraph, title: TITLE_TAG, images: [{ url: SHOP_HERO.src, alt: SHOP_HERO.alt }] },
    twitter: { ...meta.twitter, title: TITLE_TAG },
  };
}

export default async function ShopPage() {
  const shop = await getShop();
  const pieces = SHOP_PIECES.filter((p) => shop.pieces[p.slug]?.on !== false);
  const faqs = shopFaqs();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "" },
          { name: "Shop", path: "/shop" },
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />

      <ShopHero />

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
          <div className="mt-12 700:mt-14">
            <ShopCards pieces={pieces} shop={shop} />
          </div>
        </div>
      </section>

      <ShopSteps />
      <FAQ faqs={faqs} room="other" title="What people ask about the shop" />
      <Areas links={cityLinks()} />
    </>
  );
}
