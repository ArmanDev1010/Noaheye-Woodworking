import { notFound } from "next/navigation";
import CabinetConfigurator from "@/components/Cabinets/CabinetConfigurator";
import ProjectsSection from "@/components/Projects/ProjectsSection";
import PieceConfigurator from "@/components/Shop/PieceConfigurator";
import ShopCards from "@/components/Shop/ShopCards";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { cabinetPath, kindOf } from "@/lib/cabinets/catalog";
import { highestOf, shownCabinetBySlug, shownCabinets } from "@/lib/cabinets/server";
import { dollars as cabinetDollars } from "@/lib/cabinets/pricing";
import { getProjects } from "@/lib/projects";
import { getShop } from "@/lib/shop";
import { SHOP_PATH, dollars, itemBySlug, itemPath, photosFor, pickOf, pluralOf, rangeOf, shownItems, widths } from "@/lib/shop/fields";
import { JsonLd, buildBreadcrumbSchema, buildPageMetadata, buildProductSchema } from "@/lib/seo";

// A piece's page (12-22; a store's product page since 12-23, after Size?'s):
// its photos with what can be picked, its price and "Add to bag" (Shop/
// PieceConfigurator), what goes into it and its drawing at the size picked;
// the projects he picked as like it (the user's review of 12-22, point 3:
// "the projects we did that is similar to that item… Tiko can add those
// projects"); "You may also like", the same kind first. No questions and no
// map (the user, 12-23: the shop "has its own section"). Made at build time
// for the pieces there are, a new one on its first visit, again within the
// hour after he changes the catalog; one he hides is a 404.
export const revalidate = 3600;

export async function generateStaticParams() {
  return [...shownCabinets().map((c) => ({ slug: c.slug })), ...shownItems(await getShop()).map((i) => ({ slug: i.slug }))];
}

// a cabinet's page (12-25): the same address as a piece's, the product it sells
// is a cabinet made to its size, in a panel of his
const cabinetTitle = (c) => {
  const tries = [c.low != null ? `${c.name}, from ${cabinetDollars(c.low)} | Noaheye` : null, `${c.name} | Noaheye`].filter(Boolean);
  return tries.find((t) => t.length <= 62) ?? tries[tries.length - 1];
};
const cabinetDescription = (c) => {
  const from = c.low != null ? `, from ${cabinetDollars(c.low)}` : "";
  const tries = [`${c.name}, made to your size in our Los Angeles shop${from}. Over 100 panels, in 3D, with Häfele or Blum soft-close hardware.`, `${c.name}, made to your size in our Los Angeles shop${from}. Over 100 panels to pick from.`];
  return tries.find((t) => t.length <= 160) ?? tries[tries.length - 1];
};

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
  const cabinet = shownCabinetBySlug(slug);
  if (cabinet) {
    const t = cabinetTitle(cabinet);
    const image = `/images/cabinets/${cabinet.id}.jpg`;
    const meta = buildPageMetadata({ title: t, description: cabinetDescription(cabinet), path: cabinetPath(cabinet), image });
    return { ...meta, title: { absolute: t }, openGraph: { ...meta.openGraph, title: t, images: [{ url: image, alt: cabinet.name }] }, twitter: { ...meta.twitter, title: t } };
  }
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
  const cabinet = shownCabinetBySlug(slug);
  if (cabinet) {
    const path = cabinetPath(cabinet);
    const kind = kindOf(cabinet);
    const { table, ...plain } = cabinet;
    return (
      <>
        <JsonLd
          data={buildProductSchema({
            name: cabinet.name,
            description: cabinetDescription(cabinet),
            path,
            images: [`/images/cabinets/${cabinet.id}.jpg`],
            sku: cabinet.id,
            low: cabinet.low,
            high: highestOf(table),
            count: Object.values(table.prices).reduce((n, s) => n + Object.values(s).reduce((m, a) => m + a.filter(Number.isFinite).length, 0), 0),
            category: "Cabinets",
          })}
        />
        <JsonLd
          data={buildBreadcrumbSchema([
            { name: "Home", path: "" },
            { name: "Shop", path: SHOP_PATH },
            { name: cabinet.name, path },
          ])}
        />
        <CabinetConfigurator cabinet={plain} table={table} kind={kind} />
      </>
    );
  }
  const item = await shown(slug);
  if (!item) notFound();
  const shop = await getShop();

  const range = rangeOf(item);
  const kind = shop.categories.find((c) => c.id === item.category) ?? null;
  // the same kind first, then the rest, four
  const rest = shownItems(shop).filter((i) => i.id !== item.id);
  const others = [...rest.filter((i) => i.category === item.category), ...rest.filter((i) => i.category !== item.category)].slice(0, 4);
  // his picks, in his order, as long as they're shown on the website
  const shownProjects = await getProjects();
  const projects = item.projects.map((id) => shownProjects.find((p) => p.id === id)).filter(Boolean);
  const path = itemPath(item);
  const photos = photosFor(item, pickOf(item));
  const images = [...new Set([...photos, ...item.photos].map((p) => p.src))].slice(0, 8);

  return (
    <>
      {range.low != null && (
        <JsonLd
          data={buildProductSchema({
            name: item.name,
            description: item.about || item.line,
            path,
            images,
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

      <PieceConfigurator item={item} kind={kind ? { id: kind.id, name: kind.name } : null} />

      <ProjectsSection
        projects={projects}
        id="projects-like-it"
        title="Similar things we've built"
        line="Each one made in our shop for a home or a business in Los Angeles. Open one for its photos and its story."
        href="/projects"
        className="bg-stone py-16 700:py-20 1080:py-24"
      />

      {others.length > 0 && (
        <section className={`${EDGE} bg-paper py-16 700:py-20 1080:py-24`} aria-labelledby="more-title">
          <div className={WRAP}>
            <h2 id="more-title" className="pointer-events-none font-title text-[26px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[32px] 1440:text-[36px]">
              You may also like
            </h2>
            <div className="mt-7 700:mt-9">
              <ShopCards items={others} kinds={shop.categories} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
