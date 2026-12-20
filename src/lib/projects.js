import { revalidateTag, unstable_cache } from "next/cache";
import { SEED_PROJECTS } from "@/data/projects";
import { checkProjects, placeSlug } from "@/lib/projects/fields";
import { readSetting, writeSetting } from "@/lib/store";

// The projects the website shows: what Tigran saved at /admin/projects,
// or the ones it started with (data/projects) until he does. For the
// Projects pages and, once they're built, each service's and each area's
// page (projectsForService, projectsForArea: LeTara's rule, a section only
// when there are projects to show). Server only.

const KEY = "projects";

// as saved, read fresh (the admin page): { projects, savedAt }
export async function readProjects() {
  const saved = await readSetting(KEY);
  if (!saved) return { projects: SEED_PROJECTS, savedAt: null };
  return { projects: checkProjects(saved.value).projects, savedAt: saved.savedAt };
}

// kept between requests (an hour at most), dropped on each save. Keyed to the
// starting list too: the data cache outlives a deploy (Vercel's, and a local
// build's .next/cache), so a new starting list would wait out the hour (12-20:
// a build prerendered only the old seven jobs).
const seedKey = (() => {
  let h = 5381;
  for (const c of JSON.stringify(SEED_PROJECTS)) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
  return (h >>> 0).toString(36);
})();
const cached = unstable_cache(async () => (await readProjects()).projects, ["projects-v1", seedKey], { tags: [KEY], revalidate: 3600 });

async function all() {
  try {
    return await cached();
  } catch (error) {
    // the database out of reach: the starting list, rather than none
    console.error("[projects] couldn't read the saved projects", error);
    return SEED_PROJECTS;
  }
}

// the ones shown, in his order
export async function getProjects() {
  return (await all()).filter((p) => p.published && p.photos.length);
}

export async function getProject(slug) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}

const featuredFirst = (list) => [...list.filter((p) => p.featured), ...list.filter((p) => !p.featured)];

// a service's projects (SERVICES' slugs), featured first
export async function projectsForService(service, limit = 3) {
  return featuredFirst((await getProjects()).filter((p) => p.services.includes(service))).slice(0, limit);
}

// an area's projects, by the place's slug ("studio-city"), featured first
export async function projectsForArea(area, limit = 3) {
  return featuredFirst((await getProjects()).filter((p) => p.place && placeSlug(p.place) === area)).slice(0, limit);
}

// under a project: others of the same kind first, then the rest
export async function relatedProjects(project, limit = 3) {
  const others = (await getProjects()).filter((p) => p.id !== project.id);
  const same = others.filter((p) => p.services.some((s) => project.services.includes(s)));
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, limit);
}

// checks it, saves it and has the website show it: { projects, savedAt, id }
// or { errors }
export async function saveProjects(raw) {
  const { projects, errors } = checkProjects(raw);
  if (Object.keys(errors).length) return { errors };
  const { savedAt, id } = await writeSetting(KEY, projects);
  revalidateTag(KEY);
  return { projects, savedAt, id };
}
