import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectPhotos, { PhotosProvider, ProjectHero } from "@/components/Projects/ProjectPhotos";
import ProjectsCta from "@/components/Projects/ProjectsCta";
import ProjectTile from "@/components/Projects/ProjectTile";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { roomOf } from "@/data/start";
import { getProject, getProjects, relatedProjects } from "@/lib/projects";
import { paragraphs, serviceOf, styleOf, placeAndYear, tileOf } from "@/lib/projects/fields";
import { JsonLd, buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

// One job (Projects): its photos at the top with its name over them (each
// opens full size), what it is and its details, the rest of its photos,
// more jobs, then start yours. Made
// ahead for every job shown; one added later is made on its first visit,
// and a save in the admin makes them again (lib/projects' tag).

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return { title: "Project not found" };
  return buildPageMetadata({
    title: p.place ? `${p.title} in ${p.place}` : p.title,
    description: [p.summary, "Built in our Los Angeles shop by Noaheye Woodworking."].filter(Boolean).join(" "),
    path: `/projects/${p.slug}`,
    image: p.photos[0].src,
  });
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  const more = await relatedProjects(p, 3);
  const first = serviceOf(p.services[0]);
  const style = styleOf(p.style);
  const facts = [
    { label: p.services.length > 1 ? "Rooms" : "Room", value: p.services.map((s) => serviceOf(s)?.one).join(", ") },
    { label: "Where", value: p.place },
    { label: "Year", value: p.year },
    { label: "Doors", value: style?.label },
    { label: "Finish", value: p.finish },
  ].filter((f) => f.value);
  const story = paragraphs(p.story);
  const room = roomOf(p.services[0]);

  const crumbs = [{ label: "Projects", href: "/projects" }, ...(first ? [{ label: first.label, href: `/projects?service=${first.slug}` }] : [])];

  return (
    <PhotosProvider photos={p.photos} title={p.title}>
      <ProjectHero title={p.title} where={placeAndYear(p)} photos={p.photos} crumbs={crumbs} />
      <article className={`${EDGE} pb-20 pt-12 700:pb-28 700:pt-16 1080:pt-20`}>
        <div className={WRAP}>
          <div className="grid gap-10 1080:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] 1080:gap-16 1440:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
            <div className="min-w-0">
              {p.summary && (
                <p className="max-w-[24em] text-pretty font-display text-[24px] font-light leading-[1.3] tracking-[-0.015em] text-ink 700:text-[30px] 1440:text-[34px]">{p.summary}</p>
              )}
              {story.length > 0 && (
                <div className={`max-w-[36em] space-y-5 text-[17px] leading-[1.75] text-ink/90 700:text-[18px] ${p.summary ? "mt-7 700:mt-9" : ""}`}>
                  {story.map((t, i) => (
                    <p key={i}>{t}</p>
                  ))}
                </div>
              )}
            </div>
            <div>
              {facts.length > 0 && (
                <dl className="divide-y divide-line border-y border-line">
                  {facts.map((f) => (
                    <div key={f.label} className="flex gap-6 py-3.5">
                      <dt className="w-[5.5rem] shrink-0 text-[14.5px] text-muted">{f.label}</dt>
                      <dd className="min-w-0 text-[15.5px] font-medium text-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {p.features.length > 0 && (
                <>
                  <h2 className="mt-7 font-display text-[15px] font-semibold text-ink">What we built</h2>
                  <ul className="mt-3 space-y-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3 text-[15.5px] leading-snug text-ink/90">
                        <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-oak" aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          <ProjectPhotos photos={p.photos} className="mt-14 700:mt-20" />

          {more.length > 0 && (
            <section className="mt-20 700:mt-28" aria-labelledby="more-title">
              <div className="flex items-end justify-between gap-6">
                <h2 id="more-title" className="font-display text-[28px] font-light tracking-[-0.02em] text-ink 700:text-[36px]">
                  More projects
                </h2>
                <Link
                  href="/projects"
                  className="mb-1 shrink-0 font-display text-[14px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-[5px] transition-colors hover:text-bark"
                >
                  See all
                </Link>
              </div>
              <ul className="mt-6 grid gap-x-5 gap-y-8 700:mt-8 700:grid-cols-2 1080:grid-cols-3 1280:gap-x-6">
                {more.map((m, i) => (
                  <li key={m.id} className={i === 2 ? "700:max-1080:hidden" : ""}>
                    <ProjectTile project={tileOf(m)} sizes="(min-width: 1080px) 31vw, (min-width: 700px) 47vw, 100vw" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>
      <ProjectsCta room={room?.slug ?? null} style={p.style} finish={p.finish} title={room && room.slug !== "other" ? `Planning a ${room.noun}?` : "Planning something like this?"} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: p.title, path: `/projects/${p.slug}` },
        ])}
      />
    </PhotosProvider>
  );
}
