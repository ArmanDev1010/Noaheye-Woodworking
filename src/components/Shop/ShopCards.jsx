import Image from "next/image";
import Link from "next/link";
import { HiArrowUpRight } from "react-icons/hi2";
import CustomCard from "@/components/Shop/CustomCard";
import { widths } from "@/data/shop";
import { dollars, fromPrice } from "@/lib/shop/fields";

// The shop's pieces, all of them at once (12-22): each a picture of it in
// 3D on the warm sand (its page's model, made once into a picture: public/
// images/shop/<slug>.jpg), its name, its lowest price, its sizes and its
// line. Pointed at, the picture turns to the same piece in another finish
// and doors (<slug>-2.jpg), as it can be ordered. The last cell asks for
// what isn't here (CustomCard). Three across from 1080px, two from 700.
// `pieces` the ones to show (the shop's own list, those he offers).

export default function ShopCards({ pieces, shop, custom = true, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-10 700:grid-cols-2 700:gap-x-6 700:gap-y-12 1080:grid-cols-3 1080:gap-x-7 1440:gap-x-9">
      {pieces.map((p) => {
        const from = fromPrice(shop, p.slug);
        return (
          <li key={p.slug} className="min-w-0">
            <Link
              href={`/shop/${p.slug}`}
              data-name={p.name}
              className="shop-card group block rounded-[22px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#eadcc6]">
                <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]">
                  <Image src={`/images/shop/${p.slug}.jpg`} alt={`A ${p.noun} in 3D`} fill sizes="(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" className="pointer-events-none object-cover" />
                  <Image
                    src={`/images/shop/${p.slug}-2.jpg`}
                    alt=""
                    fill
                    sizes="(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw"
                    className="pointer-events-none object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-ink shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:bg-bark group-hover:text-oak 700:bottom-4 700:right-4"
                >
                  <HiArrowUpRight className="h-[18px] w-[18px]" />
                </span>
              </div>
              <div className="pointer-events-none mt-4 flex items-baseline justify-between gap-4 px-1">
                <H className="min-w-0 truncate font-title text-[25px] font-[450] leading-tight tracking-[-0.01em] text-ink 1440:text-[28px]">{p.name}</H>
                {from != null && (
                  <p className="shrink-0 font-display text-[14.5px] font-semibold tabular-nums text-ink 1440:text-[15.5px]">
                    <span className="font-normal text-muted">from </span>
                    {dollars(from)}
                  </p>
                )}
              </div>
              <p className="pointer-events-none mt-1.5 px-1 text-[15.5px] leading-snug text-muted">{p.line}</p>
              <p className="pointer-events-none mt-2.5 px-1 font-display text-[12px] font-semibold uppercase tracking-[0.14em] text-oak-deep">{widths(p)}</p>
            </Link>
          </li>
        );
      })}
      {custom && (
        <li className="min-w-0">
          <CustomCard />
        </li>
      )}
    </ul>
  );
}
