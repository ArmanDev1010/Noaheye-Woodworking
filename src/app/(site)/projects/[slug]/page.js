import Link from "next/link";
import { notFound } from "next/navigation";
import Contact from "@/components/Home/Contact";
import ProjectPhotos, { PhotosProvider, ProjectHero } from "@/components/Projects/ProjectPhotos";
import ProjectTile from "@/components/Projects/ProjectTile";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { servicePageFor } from "@/data/servicePages";
import { roomOf } from "@/data/start";
import { getProject, getProjects, relatedProjects } from "@/lib/projects";
import { paragraphs, serviceOf, styleOf, tileOf } from "@/lib/projects/fields";
import { JsonLd, buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

// One job (Projects): its photos at the top with its name, line and facts
// over them, its story and what we built, the rest of its photos (each
// opens full size), more jobs, then start yours. Made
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
  // the hero's row (the finish takes a phone's whole line)
  const facts = [
    { label: p.services.length > 1 ? "Rooms" : "Room", value: p.services.map((s) => serviceOf(s)?.one).join(", ") },
    { label: "Doors", value: style?.label },
    { label: "Finish", value: p.finish, wide: true },
    { label: "Where", value: p.place },
    { label: "Year", value: p.year },
  ].filter((f) => f.value);
  const story = paragraphs(p.story);
  const room = roomOf(p.services[0]);
  // its room page's word when it has one ("built-in", not "media wall")
  const noun = servicePageFor(room?.slug)?.noun ?? room?.noun;

  const crumbs = [{ label: "Projects", href: "/projects" }, ...(first ? [{ label: first.label, href: `/projects?service=${first.slug}` }] : [])];

  return (
    <PhotosProvider photos={p.photos} title={p.title}>
      <ProjectHero title={p.title} summary={p.summary} facts={facts} photos={p.photos} crumbs={crumbs} />
      <article className={`${EDGE} pb-24 pt-14 700:pb-28 700:pt-20 1080:pt-24`}>
        <div className={WRAP}>
          {(story.length > 0 || p.features.length > 0) && (
            <div className="pointer-events-none grid gap-10 1080:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] 1080:gap-16 1440:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
              {/* the story, its first paragraph large */}
              <div className="min-w-0">
                {story.length > 0 && (
                  <div className="max-w-[36em] text-[17px] leading-[1.75] text-ink/90 700:text-[18px]">
                    <p className="max-w-[24em] text-pretty font-title text-[25px] font-[400] leading-[1.38] tracking-[-0.01em] text-ink 700:text-[30px] 1440:text-[33px]">{story[0]}</p>
                    {story.slice(1).map((t, i) => (
                      <p key={i} className={i === 0 ? "mt-7 700:mt-9" : "mt-5"}>
                        {t}
                      </p>
                    ))}
                  </div>
                )}
              </div>
              {p.features.length > 0 && (
                <div>
                  <h2 className="border-b border-line pb-3 font-display text-[15px] font-semibold text-ink">What we built</h2>
                  <ul className="divide-y divide-line">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3 py-3.5 text-[16px] leading-snug text-ink/90">
                        <span className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-oak" aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <ProjectPhotos photos={p.photos} className="mt-14 700:mt-20" />

          {more.length > 0 && (
            <section className="mt-24 700:mt-28" aria-labelledby="more-title">
              <div className="flex items-end justify-between gap-6">
                <div>
                  <Eyebrow>Keep looking</Eyebrow>
                  <h2 id="more-title" className="pointer-events-none mt-3.5 font-title text-[29px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[36px]">
                    More projects
                  </h2>
                </div>
                <Link
                  href="/projects"
                  className="mb-1 shrink-0 font-display text-[14px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-[5px] transition-colors hover:text-bark"
                >
                  See all
                </Link>
              </div>
              <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-8 700:mt-8 700:grid-cols-2 1080:grid-cols-3 1280:gap-x-6">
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
      {/* the request (12-20, in place of the Projects foot): the job's room picked, so it starts on the door style */}
      {room && room.slug !== "other" ? (
        <Contact
          room={room.slug}
          title={`Tell us about your ${noun}`}
          line={`Pick a door style and a finish, and watch your ${noun} take shape as you answer. Then we call you and come to measure, free.`}
          className="bg-stone"
        />
      ) : (
        <Contact className="bg-stone" />
      )}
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
