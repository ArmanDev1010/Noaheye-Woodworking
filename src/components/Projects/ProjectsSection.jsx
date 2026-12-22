import Link from "next/link";
import ProjectTile from "@/components/Projects/ProjectTile";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { projectsForArea, projectsForService } from "@/lib/projects";
import { tileOf } from "@/lib/projects/fields";

// For the service pages and the area pages, once they're built (the user,
// 12-10: "the projects which were related to the services or service area
// would show up in those pages"; LeTara's way): up to three of the jobs
// for that room (`service`, SERVICES' slug: "kitchen") or that place
// (`area`, the place's slug: "studio-city"), featured ones first, and a
// link to all of them on the Projects page. Nothing at all when there are
// none (a heading over an empty row says the wrong thing).
//   <ProjectsSection service="kitchen" title="Kitchens we've built" />
//   <ProjectsSection area="studio-city" title="Projects in Studio City" />
// A town's page (12-20) gives its own `projects` (his nearest jobs) and
// `href`, and an `eyebrow`; a shop piece's (12-22) the ones he picked for
// it, up to six, with its own `id` and `line`. Where two go to a row, an
// odd last one is left out.
export default async function ProjectsSection({ service, area, projects = null, href: link = null, title, line = null, eyebrow = "Our work", id: given = null, className = "" }) {
  const list = projects ?? (service ? await projectsForService(service, 3) : area ? await projectsForArea(area, 3) : []);
  if (!list.length) return null;
  const href = link ?? (service ? `/projects?service=${service}` : `/projects?place=${area}`);
  const id = given ?? `projects-${service ?? area ?? "near"}`;
  const odd = list.length > 1 && list.length % 2 === 1;
  return (
    <section className={`${EDGE} ${className}`} aria-labelledby={id}>
      <div className={WRAP}>
        <div className="flex items-end justify-between gap-6">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 id={id} className="pointer-events-none mt-3.5 font-title text-[29px] font-[450] leading-[1.1] tracking-[-0.01em] text-ink 700:text-[36px]">
              {title}
            </h2>
            {line && <p className="pointer-events-none mt-3 max-w-[36em] text-pretty text-[16px] leading-[1.6] text-muted 700:text-[17px]">{line}</p>}
          </div>
          <Link
            href={href}
            className="mb-1 shrink-0 font-display text-[14px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-[5px] transition-colors hover:text-bark"
          >
            See all
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-8 700:mt-8 700:grid-cols-2 1080:grid-cols-3 1280:gap-x-6">
          {list.map((p, i) => (
            <li key={p.id} className={odd && i === list.length - 1 ? "700:max-1080:hidden" : ""}>
              <ProjectTile project={tileOf(p)} sizes="(min-width: 1080px) 31vw, (min-width: 700px) 47vw, 100vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
