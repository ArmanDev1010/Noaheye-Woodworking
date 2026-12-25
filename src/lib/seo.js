import { SERVICE_COUNTIES } from "@/data/areas";
import { BUSINESS, phoneHref } from "@/data/business";

// Unlisted until launch: while LAUNCHED is false every page is noindex and
// robots.txt turns crawlers away. Flip it only at launch.
export const LAUNCHED = false;

// Noaheye's own address isn't known yet (ask Tigran). On Vercel the preview
// address stands in, so a shared link's preview image comes from there.
const SITE_URL = null;
const PREVIEW_HOST = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const BASE_URL = SITE_URL || (PREVIEW_HOST ? `https://${PREVIEW_HOST}` : "http://localhost:3003");

// until a photo of his work stands in (his Instagram's)
const OG_IMAGE = "/images/designer/3d-room.png";

// Next.js metadata doesn't deep-merge openGraph between the layout and a
// page, so every page builds its own here, with its own path.
export function buildPageMetadata({ title, description, path = "", image = OG_IMAGE }) {
  const url = `${BASE_URL}${path}`;
  // The homepage's title is written whole, its brand included ("… |
  // Noaheye", to stay under 60 characters), so nothing is added to it;
  // every other page gets the layout's "%s | Noaheye Woodworking".
  const home = path === "";
  const ogTitle = !title ? BUSINESS.name : home ? title : `${title} | ${BUSINESS.name}`;
  return {
    ...(title && { title: home ? { absolute: title } : title }),
    description,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: BUSINESS.name,
      locale: "en_US",
      type: "website",
      images: [{ url: image, alt: ogTitle }],
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [image] },
  };
}

// Only confirmed facts (data/business.js): no phone, address or area until
// Tigran confirms them.
export function buildBusinessSchema() {
  const tel = phoneHref();
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${BASE_URL}/#business`,
    name: BUSINESS.name,
    description: BUSINESS.description,
    url: BASE_URL,
    image: `${BASE_URL}${OG_IMAGE}`,
    ...(tel && { telephone: tel.replace("tel:", "") }),
    ...(BUSINESS.email && { email: BUSINESS.email }),
    // the three counties (Tigran, 12-12)
    areaServed: COUNTY_AREAS,
    knowsAbout: ["Custom cabinets", "Kitchen cabinets", "Custom closets", "Bathroom vanities", "Laundry room cabinets", "Built-in cabinets", "CNC cabinetry"],
    sameAs: [BUSINESS.instagram],
  };
}

const COUNTY_AREAS = SERVICE_COUNTIES.map((c) => ({ "@type": "AdministrativeArea", name: `${c} County, CA` }));

// A room's page or a town's page (12-20): what we do there, by the business
// above. `area`: the town ({ name }), else the three counties.
export function buildServiceSchema({ name, type, description, path, area = null }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    serviceType: type,
    description,
    url: `${BASE_URL}${path}`,
    provider: { "@id": `${BASE_URL}/#business` },
    areaServed: area ? { "@type": "Place", name: area.name } : COUNTY_AREAS,
  };
}

// A piece from the shop (12-22): made to order by the business above, its
// prices from the lowest (its smallest size, painted, flat doors) to the
// highest.
export function buildProductSchema({ name, description, path, images = [], sku, low, high, count, category = "Furniture" }) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    url: `${BASE_URL}${path}`,
    ...(images.length ? { image: images.map((src) => `${BASE_URL}${src}`) } : {}),
    ...(sku ? { sku } : {}),
    category,
    brand: { "@type": "Brand", name: BUSINESS.name },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: low,
      highPrice: high,
      offerCount: count,
      availability: "https://schema.org/MadeToOrder",
      itemCondition: "https://schema.org/NewCondition",
      areaServed: COUNTY_AREAS,
      seller: { "@id": `${BASE_URL}/#business` },
    },
  };
}

// a page listing pages (the shop's pieces): [{ name, path }]
export function buildItemListSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: `${BASE_URL}${it.path}` })),
  };
}

// [{ name, path }] from the homepage down
export function buildBreadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${BASE_URL}${it.path || "/"}` })),
  };
}

// "… {{book a free measure}} …" -> "… book a free measure …" for the schema
// ({{words|/path}}, a link: the words alone)
export const plainAnswer = (a) => a.replace(/\{\{([^|}]+)(?:\|[^}]*)?\}\}/g, "$1");

export function buildFaqSchema(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: plainAnswer(f.a) },
    })),
  };
}

export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
