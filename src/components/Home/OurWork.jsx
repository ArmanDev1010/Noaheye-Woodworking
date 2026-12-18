import Image from "next/image";
import Link from "next/link";
import { HiArrowUpRight } from "react-icons/hi2";
import Logo from "@/components/UI/Logo";
import PillButton from "@/components/UI/PillButton";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, WRAP } from "@/components/UI/wrap";
import { placeAndYear, serviceOf } from "@/lib/projects/fields";

// His jobs on the homepage (12-12; the user, point 5: "something similar to
// Vista one"; point 6, search: "Our projects across Los Angeles"). Vista's
// grid on the stone; each opens its job's page. 12-13 (the user: the large
// card "just too tall", the title on one row, "All projects" without the
// count, with Vista's border and a little bigger): two rows from 1080px,
// the large one beside one as tall, then two and the card into the Projects
// page; on a tablet two a row (the large one across), on a phone one.
// Nothing when there are none.
const PLACES = [
  { cls: "700:col-span-2 1080:col-span-7", big: true, sizes: "(min-width: 1840px) 1050px, (min-width: 1080px) 58vw, 100vw" },
  { cls: "1080:col-span-5", sizes: "(min-width: 1840px) 750px, (min-width: 1080px) 42vw, (min-width: 700px) 50vw, 100vw" },
  { cls: "1080:col-span-4", sizes: "(min-width: 1840px) 600px, (min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" },
  { cls: "1080:col-span-4", sizes: "(min-width: 1840px) 600px, (min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" },
];

export default function OurWork({ jobs }) {
  if (!jobs.length) return null;
  return (
    <section className="bg-stone" aria-labelledby="work-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <Eyebrow>Our work</Eyebrow>
              <h2
                id="work-title"
                className="pointer-events-none mt-4 max-w-[13em] text-balance 1080:max-w-none 1080:whitespace-nowrap font-display text-[31px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[42px] 1440:text-[48px]"
              >
                Our projects across Los Angeles
              </h2>
            </div>
            <PillButton look="line" href="/projects" data-name="Projects" className="1080:mb-1">
              All projects
            </PillButton>
          </div>

          <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 550:gap-4 700:mt-14 700:grid-cols-[repeat(2,minmax(0,1fr))] 1080:grid-cols-[repeat(12,minmax(0,1fr))] 1080:grid-rows-[clamp(380px,32vw,540px)_300px] 1280:grid-rows-[clamp(380px,32vw,540px)_330px] 1440:mt-16">
            {jobs.map(({ project: p, photo, pos }, i) => {
              const place = PLACES[i] ?? PLACES[PLACES.length - 1];
              const room = serviceOf(p.services?.[0])?.one;
              return (
                <li key={p.id} className={place.cls}>
                  <Link
                    href={`/projects/${p.slug}`}
                    data-name={p.title}
                    className={`group relative flex h-full flex-col justify-end overflow-hidden rounded-[22px] bg-[#100c09] text-cream outline-none focus-visible:ring-4 focus-visible:ring-oak/60 ${
                      place.big ? "aspect-[4/3] 700:aspect-[16/9] 1080:aspect-auto" : "aspect-[4/3] 1080:aspect-auto"
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes={place.sizes}
                      className="pointer-events-none object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
                      style={{ objectPosition: pos }}
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100c09]/85 via-[#100c09]/10 to-transparent" />
                    <div className="pointer-events-none relative flex items-end justify-between gap-4 p-5 550:p-6 1440:p-7">
                      <div className="min-w-0">
                        <p className="flex flex-wrap gap-2">
                          {[room, placeAndYear(p)].filter(Boolean).map((t) => (
                            <span key={t} className="rounded-full bg-white/15 px-3 py-1 text-[13px] backdrop-blur-sm">
                              {t}
                            </span>
                          ))}
                        </p>
                        <h3 className={`mt-3 font-display font-normal leading-tight tracking-[-0.015em] ${place.big ? "text-[28px] 700:text-[36px]" : "text-[22px] 1440:text-[24px]"}`}>
                          {p.title}
                        </h3>
                        {place.big && p.summary && <p className="mt-2 max-w-[34em] text-[15.5px] leading-relaxed text-cream/75 max-550:hidden">{p.summary}</p>}
                      </div>
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-oak text-ink transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-focus-visible:rotate-45">
                        <HiArrowUpRight className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}

            {/* and all of them */}
            <li className={jobs.length % 2 ? "700:col-span-2 1080:col-span-4" : "1080:col-span-4"}>
              <Link
                href="/projects"
                data-name="Projects"
                className="group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-[22px] bg-oak p-6 text-ink outline-none focus-visible:ring-4 focus-visible:ring-bark/40 1440:p-7"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -right-20 text-bark/15 transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] group-hover:rotate-[40deg]"
                >
                  <Logo mark className="h-[300px] w-auto" />
                </span>
                <span className="pointer-events-none relative max-w-[16em] text-[15.5px] leading-relaxed text-ink/75">
                  Each one with its story, its details and every photo.
                </span>
                <span className="pointer-events-none relative flex items-end justify-between gap-4">
                  <span className="font-display text-[32px] font-normal leading-[1.05] tracking-[-0.02em] 1440:text-[36px]">See all projects</span>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-bark text-oak transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-focus-visible:rotate-45">
                    <HiArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
