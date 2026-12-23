"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PiArrowsOutSimpleBold, PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import PieceSketch from "@/components/Shop/PieceSketch";
import PieceViewer from "@/components/Shop/PieceViewer";
import { SampleTag } from "@/components/Shop/ShopCards";

// A piece's photos as a store shows them (12-23, after Size?'s product
// page): square, on the shop's light gray. From 1080px the photos stand in
// a rail of thumbnails at the left of the large one, arrows on it; under
// it they're a row to swipe, the next one showing at the edge, with marks
// under it. A tap opens them large (Shop/PieceViewer: the photos of the
// finish picked side by side on frosted glass; one standing in from another
// finish opens with the others shown here). The ones showing
// what's picked come first (lib/shop/fields photosFor); one in another
// finish says which ("Shown in walnut"). When a pick brings other photos,
// each fades to its new one once it's loaded, so no frame is ever empty.
// No photo at all: the piece's drawing at the size picked (PieceSketch).
// `finishOf(photo)`: the finish to name on it, or null; `finish`: the
// finish picked, by name.
//
// From 1080px (12-23, the user: "the image is too small… bucherer.com") the
// large one is as wide as its column and at most as tall as the window
// (SLOT; .pdp in globals.css): wider than tall, a studio photo (`studio`,
// made on the shop's gray) stands square in the middle of it, its sides
// fading into the gray; any other photo fills it.

export default function ItemGallery({ item, photos, size, name, finish = null, finishOf = () => null }) {
  const track = useRef(null);
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(null);
  const count = photos.length;
  const key = photos.map((p) => p.src).join("|");

  // other photos: back to the first
  useEffect(() => {
    setAt(0);
    track.current?.scrollTo({ left: 0 });
  }, [key]);

  // under 1080 the row scrolls; from it only the large one is shown
  const go = (i) => {
    const n = Math.max(0, Math.min(count - 1, i));
    setAt(n);
    const el = track.current;
    const slide = el?.children[n];
    if (el && slide && el.scrollWidth > el.clientWidth + 1) el.scrollTo({ left: slide.offsetLeft - el.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft || 0), behavior: "smooth" });
  };
  const onScroll = () => {
    const el = track.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const step = el.children[1] ? el.children[1].offsetLeft - el.children[0].offsetLeft : el.clientWidth;
    const i = Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / Math.max(1, step))));
    if (i !== at) setAt(i);
  };

  if (!count) {
    return (
      <div className="@container min-w-0">
        <PieceSketch item={item} size={size} className={`aspect-square w-full rounded-[4px] ${SLOT}`} pad="inset-x-[16%] inset-y-[18%]" />
      </div>
    );
  }

  return (
    <div className={`min-w-0 ${count > 1 ? "1080:grid 1080:grid-cols-[80px_minmax(0,1fr)] 1080:gap-4 1440:grid-cols-[88px_minmax(0,1fr)]" : ""}`}>
      {/* from 1080: the rail, as tall as the large photo (more scroll in it) */}
      {count > 1 && (
        <div className="relative hidden 1080:block">
        <ul className="no-scrollbar absolute inset-0 flex flex-col gap-2.5 overflow-y-auto" aria-label="Photos">
          {photos.map((ph, i) => (
            <li key={`${ph.src}${i}`} className="shrink-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Photo ${i + 1}: ${ph.alt}`}
                aria-current={i === at ? "true" : undefined}
                className={`relative block aspect-square w-full overflow-hidden rounded-[4px] bg-studio outline-none transition-[box-shadow,opacity] duration-200 focus-visible:ring-2 focus-visible:ring-oak ${
                  i === at ? "ring-1 ring-ink" : "opacity-75 hover:opacity-100"
                }`}
              >
                <Image src={ph.src} alt="" fill sizes="96px" className="pointer-events-none object-cover" />
              </button>
            </li>
          ))}
        </ul>
        </div>
      )}

      <div className="group/g @container relative min-w-0">
        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar -mx-7 flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-px-7 px-7 550:-mx-8 550:scroll-px-8 550:px-8 700:-mx-10 700:scroll-px-10 700:px-10 1080:mx-0 1080:block 1080:overflow-visible 1080:px-0"
          aria-roledescription="carousel"
          aria-label={`Photos of the ${name.toLowerCase()}`}
        >
          {photos.map((ph, i) => {
            const finish = finishOf(ph);
            return (
              <div
                key={i}
                className={`pdp-slot relative aspect-square shrink-0 snap-start overflow-hidden rounded-[4px] bg-studio ${count > 1 ? "w-[86%] 550:w-[78%] 700:w-[64%]" : "w-full"} 1080:w-full ${SLOT} ${
                  i === at ? "" : "1080:hidden"
                }`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
              >
                <div className={`absolute inset-0 ${ph.studio ? "pdp-shot 1080:right-auto 1080:left-1/2 1080:aspect-square 1080:-translate-x-1/2" : ""}`}>
                  <Fade photo={ph} priority={i === 0} />
                </div>
                {finish && (
                  <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 font-display text-[11px] font-semibold text-ink backdrop-blur-sm 700:left-3.5 700:top-3.5 700:text-[11.5px]">
                    Shown in {finish.toLowerCase()}
                  </span>
                )}
                {ph.sample && <SampleTag />}
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setOpen(i);
                  }}
                  className="absolute inset-0 cursor-zoom-in rounded-[4px] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60"
                  aria-label={`See this photo larger: ${ph.alt}`}
                />
                <span aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 hidden h-10 w-10 place-items-center rounded-full bg-white/85 text-ink backdrop-blur-sm 1080:grid 1080:right-4 1080:top-4">
                  <PiArrowsOutSimpleBold className="h-4 w-4" />
                </span>
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <>
            <Arrow side="left" disabled={at === 0} onClick={() => go(at - 1)} />
            <Arrow side="right" disabled={at >= count - 1} onClick={() => go(at + 1)} />
            {/* under 1080: where the row is */}
            <div className="mt-3.5 flex justify-center gap-1.5 1080:hidden" aria-hidden="true">
              {photos.map((_, i) => (
                <span key={i} className={`h-[3px] rounded-full transition-[width,background-color] duration-300 ${i === at ? "w-7 bg-ink" : "w-3.5 bg-ink/20"}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {open !== null && photos[open] && <Large photos={photos} open={open} name={name} finish={finish} finishOf={finishOf} onClose={() => setOpen(null)} />}
    </div>
  );
}

// opened large: the photos of the finish picked (the user: "the images which
// are related to current finish I am on"); one tapped that stands in from
// another finish, with the others as they're shown here
function Large({ photos, open, name, finish, finishOf, onClose }) {
  const own = photos.filter((ph) => !finishOf(ph));
  const list = own.includes(photos[open]) ? own : photos;
  const title = finish && list === own ? `${name} in ${finish.toLowerCase()}` : name;
  return <PieceViewer photos={list} index={list.indexOf(photos[open])} title={title} onClose={onClose} />;
}

// one photo, fading in over the one before it once it's loaded
// the large one from 1080: its column's width, the window's height at most
const SLOT = "1080:aspect-auto 1080:h-[min(100cqw,var(--fit))]";

function Fade({ photo, priority }) {
  const [shown, setShown] = useState({ now: photo, was: null });
  const [loaded, setLoaded] = useState(false);
  if (photo.src !== shown.now.src) {
    setShown({ now: photo, was: shown.now });
    setLoaded(false);
  }
  // the one before goes once the new one has come in
  useEffect(() => {
    if (!loaded || !shown.was) return;
    const t = setTimeout(() => setShown((s) => ({ ...s, was: null })), 560);
    return () => clearTimeout(t);
  }, [loaded, shown.was]);
  const sizes = "(min-width: 1080px) 56vw, 86vw";
  return (
    <>
      {shown.was && <Image key={`w${shown.was.src}`} src={shown.was.src} alt="" fill sizes={sizes} className="pointer-events-none object-cover" />}
      <Image
        key={shown.now.src}
        src={shown.now.src}
        alt={shown.now.alt}
        fill
        sizes={sizes}
        priority={priority && !shown.was}
        onLoad={() => setLoaded(true)}
        className={`pointer-events-none object-cover transition-opacity duration-500 ease-out ${shown.was && !loaded ? "opacity-0" : "opacity-100"}`}
      />
    </>
  );
}

function Arrow({ side, disabled, onClick }) {
  const Icon = side === "left" ? PiCaretLeftBold : PiCaretRightBold;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] transition-[opacity,background-color] duration-200 hover:bg-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:!opacity-0 group-hover/g:opacity-100 1080:grid ${
        side === "left" ? "left-4" : "right-4"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
