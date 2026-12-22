import Contact from "@/components/Home/Contact";
import ProjectsBrowser from "@/components/Projects/ProjectsBrowser";
import ProjectsHero from "@/components/Projects/ProjectsHero";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { getProjects } from "@/lib/projects";
import { SERVICES, placeSlug, tileOf } from "@/lib/projects/fields";
import { BUSINESS } from "@/data/business";
import { JsonLd, buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

// The Projects page (Tigran's email, point 9; built 12-10 from the photos
// he sent): a wall of his photos at the top (Projects/ProjectsHero), then
// his jobs by room, each opening its own page. He changes them at
// /admin/projects. The address can carry a room and a place
// (?service=kitchen&place=studio-city): a service's or an area's page links
// here that way; every one of them counts as this page for search. At its
// foot the homepage's request (Home/Contact) since 12-20, on the stone (the
// user: "instead of that 'Your Project' section lets have the contact us
// section").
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
  // only what the cards show (the hover goes through the first photos)
  const list = projects.map(tileOf);
  // the wall: every cover first, then the rest
  const wall = [...projects.map((p) => p.photos[0]), ...projects.flatMap((p) => p.photos.slice(1))].map(({ src, w, h }) => ({ src, w, h }));
  // the facts under the title, from his list: three (12-22, the user: "The
  // areas 21 lets remve it does not make sense… only [three] facts. and the
  // Rooms has the whole row because it includes more text"), the rooms last
  // so on a phone they take the second row whole
  // the rooms with the most jobs, three at most ("& more" past them), so the row stays one line
  const count = (s) => projects.filter((p) => p.services.includes(s.slug)).length;
  const used = SERVICES.filter((s) => count(s) > 0).sort((a, b) => count(b) - count(a));
  // ("Built-ins & bars" as "built-ins" here: "…, built-ins & bars & more" read badly, 12-21)
  const rooms = used.slice(0, 3).map((s) => s.label.split(" & ")[0]).map((l, i) => (i ? l.toLowerCase() : l));
  const roomsValue = used.length > 3 ? `${rooms.join(", ")} & more` : rooms.length > 1 ? `${rooms.slice(0, -1).join(", ")} & ${rooms.at(-1)}` : rooms[0];
  const facts = [
    // how many he has done, not how many are shown here (the user, 12-21)
    { label: "Projects", value: BUSINESS.projectsDone },
    { label: "Built in", value: "Our own shop" },
    rooms.length > 0 && { label: "Rooms", value: roomsValue, wide: true },
  ].filter(Boolean);

  return (
    <>
      <ProjectsHero photos={wall} facts={facts} />
      <div className={`${EDGE} pb-24 pt-10 700:pb-28 700:pt-14`}>
        <div className={WRAP}>
          {projects.length ? (
            <ProjectsBrowser projects={list} service={service} place={place} />
          ) : (
            <p className="pointer-events-none rounded-[20px] border border-dashed border-line px-6 py-14 text-center font-display text-[19px] font-semibold text-ink">
              Our projects are on their way here.
            </p>
          )}
        </div>
      </div>
      <Contact className="bg-stone" />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ])}
      />
    </>
  );
}
