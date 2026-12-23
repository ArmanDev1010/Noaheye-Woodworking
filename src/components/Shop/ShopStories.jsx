import Image from "next/image";
import Link from "next/link";
import { EDGE, TITLE, WRAP } from "@/components/UI/wrap";
import { SHOP_STORIES } from "@/data/shop";
import { itemPath } from "@/lib/shop/fields";

// "Drawn from our jobs" (12-23, the shop as a store; Mr Porter's stories side
// by side): a shop piece beside the job it was drawn from, in his own photo,
// where it was built, a line and the way to the piece. Three across from
// 900px; a row that slides sideways on a phone, the next one showing at the
// edge. Only the stories whose piece is in the shop.

export default function ShopStories({ items }) {
  const stories = SHOP_STORIES.map((s) => ({ ...s, piece: items.find((i) => i.id === s.item) })).filter((s) => s.piece);
  if (!stories.length) return null;
  return (
    <section className={`${EDGE} bg-paper py-16 700:py-20 1080:py-24`} aria-labelledby="stories-title">
      <div className={WRAP}>
        <div className="grid gap-4 1080:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 1080:items-end 1080:gap-16">
          <h2 id="stories-title" className={`pointer-events-none text-ink ${TITLE}`}>
            Drawn from our jobs
          </h2>
          <p className="pointer-events-none max-w-[32em] text-pretty text-[16.5px] leading-[1.6] text-muted 700:text-[17.5px] 1080:justify-self-end 1080:pb-1">
            Each piece in the shop started as something we built for a home in Los Angeles. These are three of them.
          </p>
        </div>
        <ul className="no-scrollbar -mx-7 mt-9 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-7 px-7 550:-mx-8 550:scroll-px-8 550:px-8 700:-mx-10 700:mt-11 700:scroll-px-10 700:px-10 900:mx-0 900:grid 900:grid-cols-3 900:gap-5 900:overflow-visible 900:px-0 1440:gap-7">
          {stories.map((s) => (
            <li key={s.item} className="w-[78%] shrink-0 snap-start 550:w-[46%] 900:w-auto">
              <Link href={itemPath(s.piece)} data-name={s.piece.name} className="group block rounded-[4px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-paper">
                <span className="relative block aspect-[3/4] overflow-hidden rounded-[4px] bg-stone">
                  <Image
                    src={s.src}
                    alt={s.alt}
                    fill
                    sizes="(min-width: 900px) 33vw, (min-width: 550px) 46vw, 78vw"
                    className="pointer-events-none object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.035]"
                  />
                </span>
                <span className="pointer-events-none mt-4 block font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-muted 700:text-[11.5px]">{s.where}</span>
                <span className="pointer-events-none mt-1.5 block text-balance font-title text-[21px] font-[450] leading-[1.2] text-ink 700:text-[23px] 1440:text-[25px]">{s.title}</span>
                <span className="pointer-events-none mt-3 inline-block font-display text-[13.5px] font-semibold text-ink underline decoration-oak decoration-2 underline-offset-[6px] transition-colors group-hover:text-bark">
                  {s.link}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
