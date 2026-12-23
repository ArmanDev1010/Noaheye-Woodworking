import Image from "next/image";
import Link from "next/link";
import PillButton from "@/components/UI/PillButton";
import { EDGE, TITLE, WRAP } from "@/components/UI/wrap";
import { placeAndYear } from "@/lib/projects/fields";

// Three of his projects on the shop's page (12-23, the user's review of the
// shop as a store, point 6: "instead of this section have a project section…
// similar to the ones you have now but… decrease the height of those
// images", the line under the title, "make sure those images look good",
// "a see more projects"; then "Select thing where it would be impressive").
// His oak kitchen with open shelves, light oak double vanity and black glass
// wardrobe wall (data/shop SHOP_PROJECTS: the first two the user's picks),
// each its best photo, square from 900px; the whole card goes to
// the project. A row that slides sideways on a phone, the next one showing
// at the edge. "See more projects" to all of them.

export default function ShopProjects({ projects }) {
  if (!projects.length) return null;
  return (
    <section className={`${EDGE} bg-paper py-16 700:py-20 1080:py-24`} aria-labelledby="shop-projects-title">
      <div className={WRAP}>
        <h2 id="shop-projects-title" className={`pointer-events-none text-ink ${TITLE}`}>
          From our projects
        </h2>
        <p className="pointer-events-none mt-3 max-w-[42em] text-pretty text-[16.5px] leading-[1.6] text-muted 700:mt-4 700:text-[17.5px]">
          Each piece in the shop started as something we built for a home in Los Angeles.
        </p>
        <ul className="no-scrollbar -mx-7 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-7 px-7 550:-mx-8 550:scroll-px-8 550:px-8 700:-mx-10 700:mt-10 700:scroll-px-10 700:px-10 900:mx-0 900:grid 900:grid-cols-3 900:gap-5 900:overflow-visible 900:px-0 1440:gap-7">
          {projects.map((p) => (
            <li key={p.slug} className="w-[78%] shrink-0 snap-start 550:w-[46%] 900:w-auto">
              <Link href={`/projects/${p.slug}`} data-name={p.title} className="group block rounded-[4px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-paper">
                <span className="relative block aspect-[5/6] overflow-hidden rounded-[4px] bg-stone 900:aspect-square">
                  <Image
                    src={p.photo.src}
                    alt={p.photo.alt}
                    fill
                    sizes="(min-width: 900px) 33vw, (min-width: 550px) 46vw, 78vw"
                    className="pointer-events-none object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.035]"
                    style={{ objectPosition: p.focus ?? "50% 50%" }}
                  />
                </span>
                <span className="pointer-events-none mt-4 block font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-muted 700:text-[11.5px]">{placeAndYear(p)}</span>
                <span className="pointer-events-none mt-1.5 block text-balance font-title text-[21px] font-[450] leading-[1.2] text-ink 700:text-[23px] 1440:text-[25px]">{p.title}</span>
                <span className="pointer-events-none mt-3 inline-block font-display text-[13.5px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-[6px] transition-colors group-hover:text-bark">
                  See the project
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex justify-center 700:mt-12">
          <PillButton href="/projects" look="line">
            See more projects
          </PillButton>
        </div>
      </div>
    </section>
  );
}
