import { BASE_URL } from "@/lib/seo";

export default function sitemap() {
  const now = new Date();
  return [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE_URL}/design`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];
}
