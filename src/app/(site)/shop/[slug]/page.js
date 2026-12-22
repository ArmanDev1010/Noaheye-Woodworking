import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import FAQ from "@/components/Home/FAQ";
import PieceConfigurator from "@/components/Shop/PieceConfigurator";
import ShopCards from "@/components/Shop/ShopCards";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { SHOP_FINISHES, SHOP_PIECES, SHOP_STYLES, pieceOf, shopFaqs, widths } from "@/data/shop";
import { getShop } from "@/lib/shop";
import { priceOf } from "@/lib/shop/fields";
import { JsonLd, buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata, buildProductSchema } from "@/lib/seo";

// A piece's page (12-22): the piece in 3D with what can be picked and its
// price, ordered from there (Shop/PieceConfigurator), drawn at the size
// picked; one he built, where there's a photo of one; the shop's other
// pieces; the shop's questions. Made at build time, again within the hour
// after a price changes; a piece he stops offering is a 404.
export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return SHOP_PIECES.map((p) => ({ slug: p.slug }));
}

const titleOf = (p) => `Custom ${p.plural}, Made in Los Angeles | Noaheye`;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const piece = pieceOf(slug);
  if (!piece) return {};
  const t = titleOf(piece);
  const description = `${piece.line} ${widths(piece).replace(/\u00a0/g, " ")}, built in our Los Angeles shop, priced as you pick, delivery included.`;
  const image = `/images/shop/${piece.slug}.jpg`;
  const meta = buildPageMetadata({ title: t, description, path: `/shop/${piece.slug}`, image });
  return {
    ...meta,
    title: { absolute: t },
    openGraph: { ...meta.openGraph, title: t, images: [{ url: image, alt: `A ${piece.noun} in 3D` }] },
    twitter: { ...meta.twitter, title: t },
  };
}

export default async function PiecePage({ params }) {
  const { slug } = await params;
  const piece = pieceOf(slug);
  const shop = await getShop();
  if (!piece || shop.pieces[piece.slug]?.on === false) notFound();

  const prices = piece.sizes.flatMap((s) => SHOP_FINISHES.flatMap((f) => SHOP_STYLES.map((st) => priceOf(shop, piece.slug, s.w, f.slug, st.slug)))).filter((n) => n != null);
  const others = SHOP_PIECES.filter((p) => p.slug !== piece.slug && shop.pieces[p.slug]?.on !== false);
  const faqs = shopFaqs();
  const path = `/shop/${piece.slug}`;

  return (
    <>
      <JsonLd
        data={buildProductSchema({
          name: piece.name,
          description: piece.about,
          path,
          image: `/images/shop/${piece.slug}.jpg`,
          low: Math.min(...prices),
          high: Math.max(...prices),
          count: prices.length,
        })}
      />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "" },
          { name: "Shop", path: "/shop" },
          { name: piece.name, path },
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />

      <PieceConfigurator piece={piece} shop={shop} poster={`/images/shop/${piece.slug}.jpg`} />

      {piece.built && (
        <section className={`${EDGE} ${SECTION} bg-paper`} aria-labelledby="built-title">
          <div className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-10 1080:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] 1080:items-end 1080:gap-16`}>
            <div className="min-w-0 1080:pb-2">
              <Eyebrow>Our work</Eyebrow>
              <h2 id="built-title" className={`pointer-events-none mt-4 text-ink ${TITLE}`}>
                One we built
              </h2>
              <p className="pointer-events-none mt-5 max-w-[30em] text-pretty text-[17px] leading-[1.6] text-muted">
                {piece.built.project
                  ? "Made to its room rather than in a set size, but built the same way, in our shop."
                  : `Made to its wall${piece.built.where ? ` in ${piece.built.where}` : ""} rather than in a set size, but built the same way, in our shop.`}
              </p>
              {piece.built.project && (
                <Link
                  href={`/projects/${piece.built.project}`}
                  className="mt-6 inline-flex rounded-sm font-display text-[14px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-[6px] transition-colors hover:text-bark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                >
                  See the whole job
                </Link>
              )}
            </div>
            <div className={`relative min-w-0 overflow-hidden rounded-[22px] bg-stone ${piece.built.h > piece.built.w ? "aspect-[4/5] 1080:aspect-[5/4]" : "aspect-[4/3]"}`}>
              <Image src={piece.built.src} alt={piece.built.alt} fill sizes="(min-width: 1080px) 62vw, 100vw" className="pointer-events-none object-cover" />
            </div>
          </div>
        </section>
      )}

      <section className={`${EDGE} ${SECTION} ${piece.built ? "bg-stone" : "bg-paper"}`} aria-labelledby="more-title">
        <div className={WRAP}>
          <Eyebrow>The shop</Eyebrow>
          <h2 id="more-title" className={`pointer-events-none mt-4 text-ink ${TITLE}`}>
            More from the shop
          </h2>
          <div className="mt-12 700:mt-14">
            <ShopCards pieces={others} shop={shop} />
          </div>
        </div>
      </section>

      <FAQ faqs={faqs} room="other" title="What people ask about the shop" className={piece.built ? "bg-paper" : "bg-stone"} />
    </>
  );
}
