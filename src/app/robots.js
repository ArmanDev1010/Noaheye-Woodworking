import { BASE_URL, LAUNCHED } from "@/lib/seo";

export default function robots() {
  if (!LAUNCHED) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${BASE_URL}/sitemap.xml` };
}
