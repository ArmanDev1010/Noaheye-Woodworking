import { getProjects } from "@/lib/projects";
import { BASE_URL } from "@/lib/seo";

export default async function sitemap() {
  const now = new Date();
  const projects = await getProjects();
  return [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE_URL}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...projects.map((p) => ({ url: `${BASE_URL}/projects/${p.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.6 })),
    { url: `${BASE_URL}/design`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];
}
