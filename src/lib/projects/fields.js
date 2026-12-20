// The projects' fields (the Projects page, and Tigran's editor at
// /admin/projects): what each one holds, its words and limits, and the
// check both the editor and the server run before a save. No secrets here:
// the browser uses it too.
//
// A project:
//   id         stays the same for good (its photos' folder, the editor's key)
//   slug       its address, /projects/<slug> (made from the title; can change)
//   title, summary (one line, under the title), story (paragraphs, split
//              by an empty line)
//   services   the rooms it shows on (SERVICES' slugs): the Projects page's
//              filter, and later each service page's "projects" section
//   place      the town or neighborhood (later each area page's section,
//              matched by placeSlug)
//   year, style (STYLES' slugs, or ""), finish, features (short lines)
//   photos     [{ src, w, h, alt }], the first is the cover
//   featured   shown first on a service's or an area's section
//   published  shown on the website
//   check      written by us from his photos: his to check (the editor
//              shows it; the website never does)

// The rooms, as Start's (data/start.js ROOMS), plus commercial work. "media"
// is the Built-ins & bars page's room (TV walls, bars, bookcases, storage);
// "other" what's none of these.
export const SERVICES = [
  { slug: "kitchen", label: "Kitchens", one: "Kitchen" },
  { slug: "closet", label: "Closets", one: "Closet" },
  { slug: "vanity", label: "Vanities", one: "Bathroom vanity" },
  { slug: "laundry", label: "Laundry rooms", one: "Laundry room" },
  { slug: "media", label: "Built-ins & bars", one: "Built-in or bar" },
  { slug: "office", label: "Home offices", one: "Home office" },
  { slug: "other", label: "Other", one: "Other" },
  { slug: "commercial", label: "Commercial", one: "Commercial" },
];

export const STYLES = [
  { slug: "slab", label: "Flat slab" },
  { slug: "shaker", label: "Shaker" },
  { slug: "gola", label: "Handleless" },
  { slug: "glass", label: "Glass doors" },
  { slug: "open", label: "Open shelving" },
];

export const LIMITS = {
  projects: 100,
  title: 70,
  slug: 70,
  summary: 160,
  story: 2400,
  place: 40,
  finish: 70,
  feature: 60,
  features: 8,
  photos: 16,
  alt: 220,
};

export const serviceOf = (slug) => SERVICES.find((s) => s.slug === slug) ?? null;
export const styleOf = (slug) => STYLES.find((s) => s.slug === slug) ?? null;

// "Studio City" → "studio-city"; "La Cañada" → "la-canada"
export const slugify = (text) =>
  String(text ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, "");

export const placeSlug = (place) => slugify(place);

// a photo's address: the shop's own (public/images/projects) or one added
// in the editor (served by app/media)
const PHOTO_SRC = /^\/(images\/projects\/[a-z0-9-]+\/[a-z0-9-]+\.(jpg|jpeg|png|webp)|media\/[a-f0-9]{24}\.jpg)$/;

const text = (v, most) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, most + 1) : "");
const line = (v, most) => text(v, most).replace(/\s+/g, " ");
const thisYear = () => new Date().getFullYear();

// A blank project, for "Add a project"
export function newProject(taken = []) {
  let id;
  do id = `p${Math.random().toString(36).slice(2, 10)}`;
  while (taken.includes(id));
  return { id, slug: "", title: "", services: [], place: "", year: thisYear(), summary: "", story: "", style: "", finish: "", features: [], photos: [], featured: false, published: true, check: false };
}

// The list as it may be saved: { projects, errors }. Errors are keyed
// "<id>.<field>" (a photo's "<id>.photos.<n>.alt"), or "list" for the
// whole. `raw` is whatever came in (the editor's draft, a saved version):
// nothing in it is trusted.
export function checkProjects(raw) {
  const errors = {};
  const projects = [];
  if (!Array.isArray(raw)) return { projects, errors: { list: "The list of projects is missing." } };
  if (raw.length > LIMITS.projects) errors.list = `At most ${LIMITS.projects} projects.`;
  const ids = new Set();
  const slugs = new Map();
  for (const p of raw.slice(0, LIMITS.projects)) {
    if (!p || typeof p !== "object") continue;
    const id = typeof p.id === "string" && /^[a-z0-9-]{1,40}$/.test(p.id) && !ids.has(p.id) ? p.id : null;
    if (!id) {
      errors.list = "Two projects share a name inside: reload the page.";
      continue;
    }
    ids.add(id);
    const err = (field, message) => {
      errors[`${id}.${field}`] ??= message;
    };
    const title = line(p.title, LIMITS.title);
    if (!title) err("title", "Give it a name.");
    else if (title.length > LIMITS.title) err("title", `At most ${LIMITS.title} characters.`);
    const slug = slugify(p.slug || title);
    if (title && !slug) err("slug", "Use some letters or numbers in it.");
    else if (slugs.has(slug)) err("slug", `"${slugs.get(slug)}" already has this address. Change one of them.`);
    else if (slug) slugs.set(slug, title);
    const services = [...new Set(Array.isArray(p.services) ? p.services : [])].filter((s) => serviceOf(s));
    if (!services.length) err("services", "Pick at least one.");
    const place = line(p.place, LIMITS.place);
    if (place.length > LIMITS.place) err("place", `At most ${LIMITS.place} characters.`);
    let year = p.year === "" || p.year == null ? null : Number(p.year);
    if (year != null && !(Number.isInteger(year) && year >= 1990 && year <= thisYear() + 1)) {
      err("year", `A year from 1990 to ${thisYear() + 1}, or leave it empty.`);
      year = null;
    }
    const summary = line(p.summary, LIMITS.summary);
    if (summary.length > LIMITS.summary) err("summary", `At most ${LIMITS.summary} characters.`);
    const story = text(p.story, LIMITS.story).replace(/\n{3,}/g, "\n\n");
    if (story.length > LIMITS.story) err("story", `At most ${LIMITS.story} characters.`);
    const style = styleOf(p.style) ? p.style : "";
    const finish = line(p.finish, LIMITS.finish);
    if (finish.length > LIMITS.finish) err("finish", `At most ${LIMITS.finish} characters.`);
    const features = (Array.isArray(p.features) ? p.features : []).map((f) => line(f, LIMITS.feature)).filter(Boolean);
    if (features.length > LIMITS.features) err("features", `At most ${LIMITS.features} lines.`);
    if (features.some((f) => f.length > LIMITS.feature)) err("features", `Each line at most ${LIMITS.feature} characters.`);
    const photos = [];
    for (const [n, ph] of (Array.isArray(p.photos) ? p.photos : []).slice(0, LIMITS.photos).entries()) {
      const src = typeof ph?.src === "string" && PHOTO_SRC.test(ph.src) ? ph.src : null;
      const w = Number(ph?.w);
      const h = Number(ph?.h);
      if (!src || !(Number.isInteger(w) && w > 0 && w < 20000) || !(Number.isInteger(h) && h > 0 && h < 20000)) {
        err("photos", "A photo didn't come through. Remove it and add it again.");
        continue;
      }
      const alt = line(ph.alt, LIMITS.alt);
      if (alt.length > LIMITS.alt) err(`photos.${n}.alt`, `At most ${LIMITS.alt} characters.`);
      photos.push({ src, w, h, alt: alt.slice(0, LIMITS.alt) });
    }
    if ((p.photos?.length ?? 0) > LIMITS.photos) err("photos", `At most ${LIMITS.photos} photos.`);
    const published = p.published === true;
    if (published && !photos.length) err("photos", "Add a photo, or hide the project from the website.");
    projects.push({
      id,
      slug,
      title: title.slice(0, LIMITS.title),
      services,
      place: place.slice(0, LIMITS.place),
      year,
      summary: summary.slice(0, LIMITS.summary),
      story: story.slice(0, LIMITS.story),
      style,
      finish: finish.slice(0, LIMITS.finish),
      features: features.slice(0, LIMITS.features).map((f) => f.slice(0, LIMITS.feature)),
      photos,
      featured: p.featured === true,
      published,
      check: p.check === true,
    });
  }
  return { projects, errors };
}

// The story's paragraphs
export const paragraphs = (story) =>
  String(story ?? "")
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);

// "Studio City, 2025": where and when, as the cards and pages show it
export const placeAndYear = (p) => [p.place, p.year].filter(Boolean).join(", ");

// what a card needs of a job (Projects/ProjectTile, a client part): its
// name, line, address, where and when, rooms, and its first two photos (the
// hover goes to the second; the user, 12-10: "max 2 images")
export const CARD_PHOTOS = 2;
export const tileOf = ({ id, slug, title, summary, place, year, services, photos }) => ({
  id,
  slug,
  title,
  summary,
  place,
  year,
  services,
  photos: photos.slice(0, CARD_PHOTOS).map(({ src, w, h, alt }) => ({ src, w, h, alt })),
});
