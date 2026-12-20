import { notFound } from "next/navigation";
import CityPage from "@/components/Services/CityPage";
import ServicePage from "@/components/Services/ServicePage";
import { CITY_PAGES, cityPage } from "@/data/cityPages";
import { SERVICE_PAGES, servicePage } from "@/data/servicePages";
import { buildPageMetadata } from "@/lib/seo";

// The rooms' pages and the towns' pages, at the words people search for
// (12-20): /custom-kitchen-cabinets-los-angeles, /custom-cabinets-glendale…
// Only these: any other address is the 404. Made at build time, and again
// within the hour after a change to the projects or the prices (their
// sections read them).
export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return [...SERVICE_PAGES, ...CITY_PAGES].map((p) => ({ slug: p.slug }));
}

const pageOf = (slug) => servicePage(slug) ?? cityPage(slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = pageOf(slug);
  if (!page) return {};
  const meta = buildPageMetadata({
    title: page.meta.title,
    description: page.meta.description,
    path: `/${page.slug}`,
    image: page.photo.src,
  });
  // written whole, the brand in it (as the homepage's), the shared card's too
  const t = page.meta.title;
  return {
    ...meta,
    title: { absolute: t },
    openGraph: { ...meta.openGraph, title: t, images: [{ url: page.photo.src, alt: page.photo.alt ?? t }] },
    twitter: { ...meta.twitter, title: t },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const service = servicePage(slug);
  if (service) return <ServicePage page={service} />;
  const city = cityPage(slug);
  if (city) return <CityPage city={city} />;
  notFound();
}
