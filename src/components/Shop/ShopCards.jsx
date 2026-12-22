import Image from "next/image";
import Link from "next/link";
import { HiArrowUpRight } from "react-icons/hi2";
import CustomCard from "@/components/Shop/CustomCard";
import SaveHeart from "@/components/Shop/SaveHeart";
import { Swatch } from "@/components/Shop/shopBits";
import { cardPhotos, dollars, fromPrice, itemPath, pickOf, queryOf, widths } from "@/lib/shop/fields";

// The shop's pieces, all of them at once (12-22): each its first photo, its
// name, its lowest price, its colors and its sizes. Pointed at, the photo
// turns to the same piece in another color (its own photos, at /admin/shop).
// The last cell asks for what isn't here (CustomCard). Three across from
// 1080px, two from 700. `items` the ones to show (those he shows). A heart
// on each photo saves it for later, as its page opens (lib/saved).
// `play`: the cards come up in turn (ShopBrowser, after a filter).

const MOST_SWATCHES = 6;

export default function ShopCards({ items, custom = true, headingLevel = 3, play = false }) {
  const H = `h${headingLevel}`;
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-10 700:grid-cols-2 700:gap-x-6 700:gap-y-12 1080:grid-cols-3 1080:gap-x-7 1440:gap-x-9">
      {items.map((item, i) => {
        const from = fromPrice(item);
        const { cover, hover } = cardPhotos(item);
        const more = item.colors.length - MOST_SWATCHES;
        return (
          <li key={item.id} className={`relative min-w-0 ${play ? "project-in" : ""}`} style={play ? { "--d": `${Math.min(i, 8) * 55}ms` } : undefined}>
            <Link
              href={itemPath(item)}
              data-name={item.name}
              className="shop-card group block rounded-[22px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#eadcc6]">
                <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]">
                  {cover && <Image src={cover.src} alt={cover.alt} fill sizes="(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" className="pointer-events-none object-cover" />}
                  {hover && (
                    <Image
                      src={hover.src}
                      alt=""
                      fill
                      sizes="(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw"
                      className="pointer-events-none object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-ink shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:bg-bark group-hover:text-oak 700:bottom-4 700:right-4"
                >
                  <HiArrowUpRight className="h-[18px] w-[18px]" />
                </span>
              </div>
              <div className="pointer-events-none mt-4 flex items-baseline justify-between gap-4 px-1">
                <H className="min-w-0 truncate font-title text-[25px] font-[450] leading-tight tracking-[-0.01em] text-ink 1440:text-[28px]">{item.name}</H>
                {from != null && (
                  <p className="shrink-0 font-display text-[14.5px] font-semibold tabular-nums text-ink 1440:text-[15.5px]">
                    <span className="font-normal text-muted">from </span>
                    {dollars(from)}
                  </p>
                )}
              </div>
              {item.line && <p className="pointer-events-none mt-1.5 px-1 text-[15.5px] leading-snug text-muted">{item.line}</p>}
              <div className="pointer-events-none mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
                {item.colors.length > 0 && (
                  <span className="flex items-center gap-1.5" aria-label={`${item.colors.length} ${item.colors.length === 1 ? "color" : "colors"}: ${item.colors.map((c) => c.name).join(", ")}`}>
                    {item.colors.slice(0, MOST_SWATCHES).map((c) => (
                      <Swatch key={c.id} color={c} className="h-[18px] w-[18px]" />
                    ))}
                    {more > 0 && <span className="font-display text-[12px] font-semibold text-muted">+{more}</span>}
                  </span>
                )}
                <span className="font-display text-[12px] font-semibold uppercase tracking-[0.14em] text-oak-deep">{widths(item)}</span>
              </div>
            </Link>
            <SaveHeart item={item} query={queryOf(item, pickOf(item), 1)} className="absolute right-3 top-3 z-10 700:right-4 700:top-4" />
          </li>
        );
      })}
      {custom && (
        <li className={`min-w-0 ${play ? "project-in" : ""}`} style={play ? { "--d": `${Math.min(items.length, 8) * 55}ms` } : undefined}>
          <CustomCard />
        </li>
      )}
    </ul>
  );
}
