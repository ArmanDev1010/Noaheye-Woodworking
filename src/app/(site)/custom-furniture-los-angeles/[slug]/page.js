import { notFound } from "next/navigation";
import FAQ from "@/components/Home/FAQ";
import ProjectsSection from "@/components/Projects/ProjectsSection";
import PieceConfigurator from "@/components/Shop/PieceConfigurator";
import ShopCards from "@/components/Shop/ShopCards";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { shopFaqs } from "@/data/shop";
import { getProjects } from "@/lib/projects";
import { getShop } from "@/lib/shop";
import { SHOP_PATH, dollars, itemBySlug, itemPath, photosFor, pickOf, pluralOf, rangeOf, shownItems, widths } from "@/lib/shop/fields";
import { JsonLd, buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata, buildProductSchema } from "@/lib/seo";

// A piece's page (12-22): its photos with what can be picked and its price,
// ordered from there (Shop/PieceConfigurator), what goes into it, drawn at
// the size picked; the projects he picked as like it (the user's review,
// point 3: "the projects we did that is similar to that item… Tiko can add
// those projects"), the shop's other pieces; the shop's questions. Made at
// build time for the pieces there are, a new one on its first visit, again
// within the hour after he changes the catalog; one he hides is a 404.
export const revalidate = 3600;

export async function generateStaticParams() {
  return shownItems(await getShop()).map((i) => ({ slug: i.slug }));
}

// "Custom Nightstands in Los Angeles, from $750 | Noaheye": what's searched,
// then its price (the user's review, point 4); shorter where it won't fit
const SMALL = new Set(["a", "an", "and", "or", "of", "in", "on", "for", "the", "to", "with"]);
const titleCase = (s) => s.replace(/\S+/g, (w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1)));
const titleOf = (item) => {
  const low = rangeOf(item).low;
  const plural = titleCase(pluralOf(item));
  const words = `Custom ${plural} in Los Angeles`;
  const tries = [low != null ? `${words}, from ${dollars(low)} | Noaheye` : null, `${words} | Noaheye`, `Custom ${plural} | Noaheye`].filter(Boolean);
  return tries.find((t) => t.length <= 62) ?? tries[tries.length - 1];
};
const descriptionOf = (item) => {
  const low = rangeOf(item).low;
  const tail = `${widths(item).replace(/\u00a0/g, " ")}, made to order in our Los Angeles shop${low != null ? `, from ${dollars(low)}` : ""}, delivery included.`;
  const full = `${item.line ? `${item.line} ` : ""}${tail[0].toUpperCase()}${tail.slice(1)}`;
  return full.length <= 160 ? full : `Custom ${item.name.toLowerCase()}, ${tail}`.slice(0, 160);
};
const shown = async (slug) => {
  const item = itemBySlug(await getShop(), slug);
  return item && shownItems({ items: [item] }).length ? item : null;
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = await shown(slug);
  if (!item) return {};
  const t = titleOf(item);
  const description = descriptionOf(item);
  const photo = photosFor(item, pickOf(item))[0];
  const meta = buildPageMetadata({ title: t, description, path: itemPath(item), image: photo?.src });
  return {
    ...meta,
    title: { absolute: t },
    openGraph: { ...meta.openGraph, title: t, images: photo ? [{ url: photo.src, alt: photo.alt }] : meta.openGraph?.images },
    twitter: { ...meta.twitter, title: t },
  };
}

export default async function PiecePage({ params }) {
  const { slug } = await params;
  const item = await shown(slug);
  if (!item) notFound();
  const shop = await getShop();

  const range = rangeOf(item);
  const others = shownItems(shop).filter((i) => i.id !== item.id);
  // his picks, in his order, as long as they're shown on the website
  const shownProjects = await getProjects();
  const projects = item.projects.map((id) => shownProjects.find((p) => p.id === id)).filter(Boolean);
  const turn = projects.length > 0;
  const faqs = shopFaqs({ item });
  const path = itemPath(item);
  const photos = photosFor(item, pickOf(item));

  return (
    <>
      {range.low != null && (
        <JsonLd
          data={buildProductSchema({
            name: item.name,
            description: item.about || item.line,
            path,
            images: [...new Set([...photos, ...item.photos].map((p) => p.src))].slice(0, 8),
            sku: item.id,
            low: range.low,
            high: range.high,
            count: range.count,
          })}
        />
      )}
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "" },
          { name: "Shop", path: SHOP_PATH },
          { name: item.name, path },
        ])}
      />
      <JsonLd data={buildFaqSchema(faqs)} />

      <PieceConfigurator item={item} />

      <ProjectsSection
        projects={projects}
        id="projects-like-it"
        title="Similar things we've built"
        line="Each one made in our shop for a home or a business in Los Angeles. Open one for its photos and its story."
        href="/projects"
        className={`${SECTION} bg-stone`}
      />

      {others.length > 0 && (
        <section className={`${EDGE} ${SECTION} ${turn ? "bg-paper" : "bg-stone"}`} aria-labelledby="more-title">
          <div className={WRAP}>
            <Eyebrow>The shop</Eyebrow>
            <h2 id="more-title" className={`pointer-events-none mt-4 text-ink ${TITLE}`}>
              More from the shop
            </h2>
            <div className="mt-12 700:mt-14">
              <ShopCards items={others} />
            </div>
          </div>
        </section>
      )}

      <FAQ faqs={faqs} room="other" title="What people ask about the shop" className={turn ? "bg-stone" : "bg-paper"} />
    </>
  );
}
