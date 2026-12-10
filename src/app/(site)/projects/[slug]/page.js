import Link from "next/link";
import { notFound } from "next/navigation";
import { PiCaretRight } from "react-icons/pi";
import ProjectPhotos from "@/components/Projects/ProjectPhotos";
import ProjectsCta from "@/components/Projects/ProjectsCta";
import ProjectTile, { placeAndYear } from "@/components/Projects/ProjectTile";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { roomOf } from "@/data/start";
import { getProject, getProjects, relatedProjects } from "@/lib/projects";
import { paragraphs, serviceOf, styleOf } from "@/lib/projects/fields";
import { JsonLd, buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

// One job (Projects): its name, where and when, its photos (each opens full
// size), what we built and its details, more jobs, then start yours. Made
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

  return (
    <>
      <article className={`${EDGE} pb-20 pt-[108px] 700:pb-28 700:pt-[128px] 1080:pt-[148px]`}>
        <div className={WRAP}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 font-display text-[13.5px] font-semibold text-muted">
              <li>
                <Link href="/projects" className="rounded-sm transition-colors hover:text-ink">
                  Projects
                </Link>
              </li>
              {first && (
                  <li className="flex items-center gap-1.5">
                    <PiCaretRight className="h-3.5 w-3.5 text-muted/60" aria-hidden="true" />
                    <Link href={`/projects?service=${first.slug}`} className="rounded-sm transition-colors hover:text-ink">
                      {first.label}
                    </Link>
                  </li>
              )}
            </ol>
          </nav>

          <header className="mt-5 grid gap-4 pb-8 700:mt-6 700:pb-10 1080:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] 1080:items-end 1080:gap-12 1440:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
            <div>
              <h1 className="max-w-[14em] text-balance font-display text-[40px] font-light leading-[1.02] tracking-[-0.03em] text-ink 550:text-[48px] 700:text-[60px] 1440:text-[72px]">
                {p.title}
              </h1>
              {placeAndYear(p) && <p className="mt-3 font-display text-[15px] font-semibold text-oak-deep 700:mt-4 700:text-[16px]">{placeAndYear(p)}</p>}
            </div>
            {p.summary && <p className="max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:pb-1">{p.summary}</p>}
          </header>

          <ProjectPhotos photos={p.photos} title={p.title} />

          {(story.length > 0 || facts.length > 0) && (
            <div className="mt-12 grid gap-10 700:mt-16 1080:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] 1080:gap-12 1440:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
              <div className="max-w-[36em] space-y-5 text-[17px] leading-[1.75] text-ink/90 700:text-[18px]">
                {story.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
              </div>
              <div>
                <dl className="divide-y divide-line border-y border-line">
                  {facts.map((f) => (
                    <div key={f.label} className="flex gap-6 py-3.5">
                      <dt className="w-[5.5rem] shrink-0 text-[14.5px] text-muted">{f.label}</dt>
                      <dd className="min-w-0 text-[15.5px] font-medium text-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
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
          )}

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
                    <ProjectTile project={m} variant="row" sizes="(min-width: 1080px) 31vw, (min-width: 700px) 47vw, 100vw" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>
      <ProjectsCta room={room?.slug ?? null} title={room && room.slug !== "other" ? `Planning a ${room.noun}?` : "Planning something like this?"} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: p.title, path: `/projects/${p.slug}` },
        ])}
      />
    </>
  );
}
