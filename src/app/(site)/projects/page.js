import ProjectsBrowser from "@/components/Projects/ProjectsBrowser";
import ProjectsCta from "@/components/Projects/ProjectsCta";
import ProjectsHero from "@/components/Projects/ProjectsHero";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { getProjects } from "@/lib/projects";
import { SERVICES, placeSlug } from "@/lib/projects/fields";
import { JsonLd, buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

// The Projects page (Tigran's email, point 9; built 12-10 from the photos
// he sent): a wall of his photos at the top (Projects/ProjectsHero), then
// his jobs by room, each opening its own page. He changes them at
// /admin/projects. The address can carry a room and a place
// (?service=kitchen&place=studio-city): a service's or an area's page links
// here that way; every one of them counts as this page for search.
export const metadata = buildPageMetadata({
  title: "Custom Cabinet Projects in Los Angeles",
  description:
    "Kitchens, closets and vanities we've built in our shop and installed around Los Angeles. See the work up close, then plan yours.",
  path: "/projects",
});

export default async function ProjectsPage({ searchParams }) {
  const projects = await getProjects();
  const q = await searchParams;
  const service = SERVICES.some((s) => s.slug === q?.service) ? q.service : null;
  const place = typeof q?.place === "string" && projects.some((p) => placeSlug(p.place) === q.place) ? q.place : null;
  // only what the list shows: the cover and the next photo (the hover)
  const list = projects.map(({ id, slug, title, place, year, services, photos }) => ({ id, slug, title, place, year, services, photos: photos.slice(0, 2) }));
  // the wall: every cover first, then the rest
  const wall = [...projects.map((p) => p.photos[0]), ...projects.flatMap((p) => p.photos.slice(1))].map(({ src, w, h }) => ({ src, w, h }));

  return (
    <>
      <ProjectsHero photos={wall} count={projects.length} />
      <div className={`${EDGE} pb-20 pt-10 700:pb-28 700:pt-14`}>
        <div className={WRAP}>
          {projects.length ? (
            <ProjectsBrowser projects={list} service={service} place={place} />
          ) : (
            <p className="rounded-[20px] border border-dashed border-line px-6 py-14 text-center font-display text-[19px] font-semibold text-ink">
              Our projects are on their way here.
            </p>
          )}
        </div>
      </div>
      <ProjectsCta title="Planning a kitchen, a closet or a vanity?" />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ])}
      />
    </>
  );
}
