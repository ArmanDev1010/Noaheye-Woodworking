import { BASE_URL, LAUNCHED } from "@/lib/seo";

export default function robots() {
  if (!LAUNCHED) return { rules: { userAgent: "*", disallow: "/" } };
  // the admin (signed in only) stays out of search
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }, sitemap: `${BASE_URL}/sitemap.xml` };
}
