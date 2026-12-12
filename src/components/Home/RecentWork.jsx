import Link from "next/link";
import { HiArrowUpRight } from "react-icons/hi2";
import ProjectTile from "@/components/Projects/ProjectTile";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { tileOf } from "@/lib/projects/fields";

// More of his jobs, near the homepage's foot (12-11): three from the
// Projects page as its cards show them (featured first, in his order),
// leaving out the ones whose photos the page already shows (the hero's and
// the rooms'), and the way to all of them. Nothing when there are none.
export default function RecentWork({ projects, total }) {
  if (!projects.length) return null;
  return (
    <section className="bg-paper" aria-labelledby="work-title">
      <div className={`${EDGE} py-20 700:py-28 1440:py-36`}>
        <div className={WRAP}>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <h2
              id="work-title"
              className="pointer-events-none font-display text-[34px] font-light leading-[1.05] tracking-[-0.025em] text-ink 700:text-[46px] 1440:text-[54px]"
            >
              More of our work
            </h2>
            <Link
              href="/projects"
              data-name="Projects"
              className="group mb-1 inline-flex items-center gap-3 rounded-full font-display text-[15px] font-semibold text-ink outline-none focus-visible:ring-4 focus-visible:ring-oak/45"
            >
              <span className="pointer-events-none">See all {total} projects</span>
              <span
                aria-hidden="true"
                className="pointer-events-none grid h-10 w-10 place-items-center rounded-full bg-bark text-oak transition-[rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-focus-visible:rotate-45"
              >
                <HiArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
          <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-10 700:mt-12 700:grid-cols-[repeat(2,minmax(0,1fr))] 1080:grid-cols-[repeat(3,minmax(0,1fr))] 1280:gap-x-6">
            {projects.map((p, i) => (
              <li key={p.id} className={i === 2 ? "700:max-1080:hidden" : ""}>
                <ProjectTile project={tileOf(p)} sizes="(min-width: 1840px) 580px, (min-width: 1080px) 31vw, (min-width: 700px) 47vw, 100vw" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
