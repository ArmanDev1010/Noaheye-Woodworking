import { CITY_PAGES } from "@/data/cityPages";
import { SERVICE_NAV } from "@/data/serviceNav";
import { SHOP_PIECES } from "@/data/shop";
import { getProjects } from "@/lib/projects";
import { getShop } from "@/lib/shop";
import { BASE_URL } from "@/lib/seo";

export default async function sitemap() {
  const now = new Date();
  const [projects, shop] = await Promise.all([getProjects(), getShop()]);
  return [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    // the rooms' pages and the towns' (app/(site)/[slug], 12-20)
    ...Object.values(SERVICE_NAV).map((s) => ({ url: `${BASE_URL}/${s.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.9 })),
    ...CITY_PAGES.map((c) => ({ url: `${BASE_URL}/${c.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.7 })),
    { url: `${BASE_URL}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...projects.map((p) => ({ url: `${BASE_URL}/projects/${p.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.6 })),
    { url: `${BASE_URL}/design`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    // the shop and its pieces (12-22)
    { url: `${BASE_URL}/shop`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...SHOP_PIECES.filter((p) => shop.pieces[p.slug]?.on !== false).map((p) => ({ url: `${BASE_URL}/shop/${p.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.6 })),
  ];
}
