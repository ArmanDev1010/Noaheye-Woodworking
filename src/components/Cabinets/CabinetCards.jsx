"use client";

import Image from "next/image";
import Link from "next/link";
import SaveHeart from "@/components/Shop/SaveHeart";
import { cabinetPath } from "@/lib/cabinets/catalog";
import { defaultConfig, dollars, queryOf } from "@/lib/cabinets/pricing";

// The cabinets as the shop's cards show a piece (Shop/ShopCards: a square
// still on the light gray, the kind, its name, "From $…", a heart): the
// still is the cabinet in 3D in the first panel, doors open
// (public/images/cabinets/<id>.jpg, rendered from the same model as its page).
// 12-25.
export default function CabinetCards({ cabinets, kinds }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-9 550:gap-x-4 700:gap-x-5 700:gap-y-12 1080:grid-cols-4 1440:gap-x-7">
      {cabinets.map((c) => (
        <li key={c.id} className="relative min-w-0">
          <Link href={cabinetPath(c)} data-name={c.name} className="group block rounded-[4px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-paper">
            <div className="relative aspect-square overflow-hidden rounded-[4px] bg-studio">
              <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.035]">
                <Image src={`/images/cabinets/${c.id}.jpg`} alt={`${c.name}, in 3D`} fill sizes="(min-width: 1080px) 25vw, 50vw" className="pointer-events-none object-cover" />
              </div>
            </div>
            <div className="pointer-events-none mt-3 px-0.5 700:mt-4">
              <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted 700:text-[11px]">{kinds.find((k) => k.id === c.kind)?.one ?? ""}</p>
              <h3 className="mt-1 line-clamp-2 font-title text-[18px] font-[450] leading-tight tracking-[-0.005em] text-ink underline-offset-[5px] group-hover:underline 700:text-[21px] 1440:text-[23px]">{c.name}</h3>
              {c.low != null && (
                <p className="mt-1 font-display text-[13.5px] font-semibold tabular-nums text-ink 700:mt-1.5 700:text-[14.5px]">
                  <span className="font-normal text-muted">From </span>
                  {dollars(c.low)}
                </p>
              )}
            </div>
          </Link>
          <SaveHeart item={{ id: c.id, name: c.name }} query={queryOf(defaultConfig(c), 1)} className="absolute right-2 top-2 z-10 max-550:h-10 max-550:w-10 700:right-3 700:top-3" />
        </li>
      ))}
    </ul>
  );
}
