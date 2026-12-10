import ProjectsBrowser from "@/components/Projects/ProjectsBrowser";
import ProjectsCta from "@/components/Projects/ProjectsCta";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { getProjects } from "@/lib/projects";
import { SERVICES, placeSlug } from "@/lib/projects/fields";
import { JsonLd, buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

// The Projects page (Tigran's email, point 9; built 12-10 from the photos
// he sent): his jobs, by room, each opening its own page. He changes them
// at /admin/projects. The address can carry a room and a place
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
  // only what the list shows
  const list = projects.map(({ id, slug, title, place, year, services, photos }) => ({ id, slug, title, place, year, services, photos: photos.slice(0, 1) }));

  return (
    <>
      <div className={`${EDGE} pb-20 pt-[116px] 700:pb-28 700:pt-[136px] 1080:pt-[156px]`}>
        <div className={WRAP}>
          <header className="grid gap-5 pb-9 700:pb-12 1080:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] 1080:items-end 1080:gap-12 1440:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
            <h1 className="font-display text-[68px] font-light leading-[0.88] tracking-[-0.04em] text-ink 400:text-[78px] 700:text-[112px] 1080:text-[132px] 1440:text-[156px]">
              Projects
              <sup className="relative top-[0.5em] ml-[0.08em] align-top font-display text-[0.19em] font-medium tracking-normal text-oak-deep">
                {projects.length}
              </sup>
            </h1>
            <p className="max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:pb-3">
              Kitchens, closets and vanities we&apos;ve built in our shop and installed around Los Angeles. Pick one to see it up close.
            </p>
          </header>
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
