"use client";

import Image from "next/image";
import { HiArrowRight } from "react-icons/hi2";
import PieceSketch from "@/components/Shop/PieceSketch";
import { KIND_EVENT } from "@/components/Shop/ShopBrowser";
import { cardPhotos } from "@/lib/shop/fields";

// "Shop by room", as stores have their categories (12-23; Nixon's and Mr
// Porter's rows): each of his kinds that has a piece, its first piece's
// photo on the shop's gray, its name and how many. A tap shows only those
// in the list below (ShopBrowser) and goes down to it. Shown only when
// there are two kinds or more. On a phone no arrow, so a name as long as
// "Living & dining" has the tile's width.

export default function ShopRooms({ rooms }) {
  if (rooms.length < 2) return null;
  const go = (id) => {
    window.dispatchEvent(new CustomEvent(KIND_EVENT, { detail: id }));
    document.getElementById("pieces")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <ul className={`grid grid-cols-2 gap-3 550:gap-4 ${rooms.length >= 4 ? "1080:grid-cols-4" : "1080:grid-cols-3"} 1080:gap-5 1440:gap-7`}>
      {rooms.map(({ id, name, count, item }) => {
        const { cover } = cardPhotos(item);
        return (
          <li key={id} className="min-w-0">
            <button
              type="button"
              onClick={() => go(id)}
              aria-label={`${name}: show the ${count} ${count === 1 ? "piece" : "pieces"}`}
              className="group block w-full rounded-[4px] text-left outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
            >
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[4px] bg-studio 1080:aspect-[5/4]">
                <span className="absolute inset-0 block transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]">
                  {cover ? (
                    <Image src={cover.src} alt="" fill sizes="(min-width: 1080px) 25vw, 50vw" className="pointer-events-none object-cover" />
                  ) : (
                    <PieceSketch item={item} className="absolute inset-0" pad="inset-x-[22%] inset-y-[20%]" />
                  )}
                </span>
              </span>
              <span className="pointer-events-none mt-3 flex items-center justify-between gap-3 px-0.5 700:mt-3.5">
                <span className="min-w-0">
                  <span className="block truncate font-title text-[19px] font-[450] leading-tight text-ink 700:text-[22px] 1440:text-[24px]">{name}</span>
                  <span className="mt-0.5 block font-display text-[12.5px] font-medium tabular-nums text-muted 700:text-[13px]">
                    {count} {count === 1 ? "piece" : "pieces"}
                  </span>
                </span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ink transition-colors duration-300 group-hover:border-bark group-hover:bg-bark group-hover:text-cream max-550:hidden 700:h-10 700:w-10">
                  <HiArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
