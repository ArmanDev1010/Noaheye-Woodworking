"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import PieceSketch from "@/components/Shop/PieceSketch";
import SaveHeart from "@/components/Shop/SaveHeart";
import { Swatch } from "@/components/Shop/shopBits";
import { cardPhotos, dollars, fromPrice, itemPath, pickOf, priceOf, queryOf } from "@/lib/shop/fields";

// The shop's pieces as a store shows them (12-23, the user: "feel like a
// e-commerce store", after Size?, Nixon and Mr Porter): a square photo on
// the shop's light gray, the piece's name and what it starts at, and its
// finishes as swatches under it. A swatch shows the piece in that finish
// (its own photo, from /admin/shop) and the card then opens on it, priced
// in it. Pointed at, the photo turns to its next view. A heart on the photo
// saves it for later (lib/saved). A piece with no photo shows its drawing
// (Shop/PieceSketch). Two across on a phone and a tablet, four from 1080px.
// `play`: the cards come up in turn (ShopBrowser, after a filter).
// `banner`: a tile two cards wide (Shop/CustomTile: the shop's list): on a
// phone and a tablet after the first four (12-24, the user: "you would see
// 4 items then you would see the banner"; after two when there are two or
// three, so no row is left with a hole), from 1080 held in the second row
// once there are four pieces or more; with fewer it follows them. From 1080 the tile is as tall as the cards in its
// row (its item is stretched to the row; it's a container for the tile's
// own sizes).

const MOST_SWATCHES = 5;
const SIZES = "(min-width: 1080px) 25vw, 50vw";

export default function ShopCards({ items, headingLevel = 3, play = false, kinds = null, banner = null, className = "" }) {
  const cells = items.map((item, i) => (
    <li key={item.id} className={`relative min-w-0 ${play ? "project-in" : ""}`} style={play ? { "--d": `${Math.min(i, 8) * 55}ms` } : undefined}>
      <Card item={item} headingLevel={headingLevel} kind={kinds?.find((k) => k.id === item.category)?.name ?? null} />
    </li>
  ));
  if (banner) {
    const at = items.length >= 4 ? 4 : Math.min(2, items.length);
    cells.splice(
      at,
      0,
      <li
        key="banner"
        className={`@container col-span-2 min-w-0 ${items.length >= 4 ? "1080:col-start-1 1080:row-start-2" : ""} ${play ? "project-in" : ""}`}
        style={play ? { "--d": `${at * 55}ms` } : undefined}
      >
        {banner}
      </li>,
    );
  }
  return <ul className={`grid grid-cols-2 gap-x-3 gap-y-9 550:gap-x-4 700:gap-x-5 700:gap-y-12 1080:grid-cols-4 1440:gap-x-7 ${className}`}>{cells}</ul>;
}

export function Card({ item, headingLevel = 3, kind = null }) {
  const H = `h${headingLevel}`;
  const [color, setColor] = useState(null); // a swatch picked on the card
  const pick = { ...pickOf(item), ...(color ? { color } : {}) };
  const { cover, hover } = cardPhotos(item, color);
  const href = color ? `${itemPath(item)}?${queryOf(item, pick)}` : itemPath(item);
  const from = fromPrice(item);
  // a finish picked: what the piece costs in it, in its smallest size
  const price = color ? priceOf(item, { ...pick, size: item.sizes[0]?.id }) : from;
  const finish = item.colors.find((c) => c.id === pick.color);
  const more = item.colors.length - MOST_SWATCHES;

  return (
    <>
      <Link
        href={href}
        data-name={item.name}
        className="group block rounded-[4px] outline-none focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
      >
        <div className="relative aspect-square overflow-hidden rounded-[4px] bg-studio">
          {cover ? (
            <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.035]">
              <Image key={cover.src} src={cover.src} alt={cover.alt} fill sizes={SIZES} className="pointer-events-none object-cover" />
              {hover && (
                <Image
                  src={hover.src}
                  alt=""
                  fill
                  sizes={SIZES}
                  className="pointer-events-none object-cover opacity-0 transition-opacity duration-500 ease-out [@media(hover:hover)]:group-hover:opacity-100"
                />
              )}
            </div>
          ) : (
            <PieceSketch item={item} className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.035]" />
          )}
          {cover?.sample && <SampleTag />}
        </div>
        <div className="pointer-events-none mt-3 px-0.5 700:mt-4">
          {kind && <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted 700:text-[11px]">{kind}</p>}
          <H className={`truncate font-title text-[18px] font-[450] leading-tight tracking-[-0.005em] text-ink underline-offset-[5px] group-hover:underline 700:text-[21px] 1440:text-[23px] ${kind ? "mt-1" : ""}`}>{item.name}</H>
          {price != null && (
            <p className="mt-1 font-display text-[13.5px] font-semibold tabular-nums text-ink 700:mt-1.5 700:text-[14.5px]">
              <span className="font-normal text-muted">From </span>
              {dollars(price)}
            </p>
          )}
        </div>
      </Link>

      {/* its finishes: each shows the piece in it */}
      {item.colors.length > 1 && (
        <div className="mt-2.5 flex items-center gap-1 px-0.5 700:mt-3" role="group" aria-label={`${item.name} finishes`}>
          {item.colors.slice(0, MOST_SWATCHES).map((c) => {
            const on = c.id === pick.color;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.id === item.color ? null : c.id)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setColor(c.id === item.color ? null : c.id)}
                aria-pressed={on}
                aria-label={`Show it in ${c.name.toLowerCase()}`}
                title={c.name}
                className="grid h-7 w-7 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-oak 700:h-8 700:w-8"
              >
                <span className={`grid place-items-center rounded-full p-[2px] ring-1 transition-shadow duration-200 ${on ? "ring-ink" : "ring-transparent"}`}>
                  <Swatch color={c} className="h-[17px] w-[17px] 700:h-[19px] 700:w-[19px]" />
                </span>
              </button>
            );
          })}
          {more > 0 && <span className="pointer-events-none pl-1 font-display text-[12px] font-semibold text-muted">+{more}</span>}
          <span className="sr-only" aria-live="polite">
            {color && finish ? `Showing ${finish.name.toLowerCase()}` : ""}
          </span>
        </div>
      )}

      <SaveHeart item={item} query={queryOf(item, pick, 1)} className="absolute right-2 top-2 z-10 max-550:h-10 max-550:w-10 700:right-3 700:top-3" />
    </>
  );
}

// on a photo made for the demo with an image model (lib/shop/defaults):
// said plainly, till his own photos are in (they leave at launch). `at`:
// where it sits (the lower left of its photo unless told)
export function SampleTag({ at = "bottom-2 left-2 700:bottom-3 700:left-3" }) {
  return (
    <span className={`pointer-events-none absolute rounded-full bg-white/85 px-2 py-[3px] font-display text-[10px] font-semibold text-muted backdrop-blur-sm 700:text-[10.5px] ${at}`}>
      Sample image
    </span>
  );
}
