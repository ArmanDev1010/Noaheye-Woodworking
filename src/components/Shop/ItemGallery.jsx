"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PiArrowsOutSimpleBold, PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import { Viewer } from "@/components/Projects/ProjectPhotos";

// A piece's photos (12-22, the user: photos rather than the 3D, so Tigran
// can add his own): the ones that show what's picked, first. A slide each,
// swiped on a phone (dots under them), with thumbnails and arrows on a
// computer; a tap opens them large (the projects' viewer). When a pick
// brings other photos, each slide fades to its new photo once it's loaded,
// so the page never shows an empty frame. `aspect` the frame's shape (the
// piece's first photo's), `after` slides that aren't photos (its drawing).

export default function ItemGallery({ photos, name, aspect = 4 / 3, after = [] }) {
  const track = useRef(null);
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(null);
  const count = photos.length + after.length;
  const key = photos.map((p) => p.src).join("|");

  // other photos: back to the first
  useEffect(() => {
    setAt(0);
    track.current?.scrollTo({ left: 0 });
  }, [key]);

  const go = (i) => {
    const el = track.current;
    if (!el) return;
    const n = Math.max(0, Math.min(count - 1, i));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    setAt(n);
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (i !== at) setAt(i);
  };

  return (
    <div className="min-w-0">
      <div className="group/g relative">
        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[22px] bg-[#eadcc6] 1080:rounded-[26px]"
          style={{ aspectRatio: aspect }}
          aria-roledescription="carousel"
          aria-label={`Photos of the ${name.toLowerCase()}`}
        >
          {photos.map((ph, i) => (
            <div key={i} className="relative h-full w-full shrink-0 snap-center snap-always" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`}>
              <Fade photo={ph} priority={i === 0} />
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setOpen(i);
                }}
                className="absolute inset-0 cursor-zoom-in rounded-[22px] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60 1080:rounded-[26px]"
                aria-label={`See this photo larger: ${ph.alt}`}
              />
            </div>
          ))}
          {after.map((slide, i) => (
            <div key={`a${i}`} className="relative h-full w-full shrink-0 snap-center snap-always" role="group" aria-roledescription="slide" aria-label={`${photos.length + i + 1} of ${count}`}>
              {slide}
            </div>
          ))}
        </div>

        {/* larger, and the arrows (a computer) */}
        {photos[at] && (
          <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/85 text-ink shadow-[0_6px_18px_-10px_rgb(42_33_27/0.5)] backdrop-blur-sm 700:right-4 700:top-4">
            <PiArrowsOutSimpleBold className="h-4 w-4" />
          </span>
        )}
        {count > 1 && (
          <>
            <Arrow side="left" disabled={at === 0} onClick={() => go(at - 1)} />
            <Arrow side="right" disabled={at >= count - 1} onClick={() => go(at + 1)} />
          </>
        )}
      </div>

      {count > 1 && (
        <>
          {/* a phone: dots */}
          <div className="mt-3.5 flex justify-center gap-2 700:hidden" aria-hidden="true">
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className={`h-[7px] rounded-full transition-[width,background-color] duration-300 ${i === at ? "w-5 bg-bark" : "w-[7px] bg-ink/20"}`} />
            ))}
          </div>
          {/* from 700: thumbnails */}
          <ul className="no-scrollbar mt-3 hidden gap-2.5 overflow-x-auto 700:flex">
            {photos.map((ph, i) => (
              <li key={`${ph.src}${i}`} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Photo ${i + 1}: ${ph.alt}`}
                  aria-current={i === at ? "true" : undefined}
                  className={`relative block h-[66px] w-[88px] overflow-hidden rounded-[12px] bg-[#eadcc6] outline-none ring-offset-2 ring-offset-paper transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-oak ${
                    i === at ? "ring-2 ring-bark" : "ring-0 hover:ring-2 hover:ring-bark/30"
                  }`}
                >
                  <Image src={ph.src} alt="" fill sizes="88px" className="pointer-events-none object-cover" />
                </button>
              </li>
            ))}
            {after.map((_, i) => (
              <li key={`t${i}`} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(photos.length + i)}
                  aria-current={photos.length + i === at ? "true" : undefined}
                  className={`grid h-[66px] w-[88px] place-items-center rounded-[12px] border border-line bg-white font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-muted outline-none ring-offset-2 ring-offset-paper transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-oak ${
                    photos.length + i === at ? "ring-2 ring-bark" : "hover:ring-2 hover:ring-bark/30"
                  }`}
                >
                  Sizes
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {open !== null && photos[open] && <Viewer photos={photos} index={open} title={name} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}

// one photo, fading in over the one before it once it's loaded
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
  const sizes = "(min-width: 1080px) 56vw, 100vw";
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
      className={`absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] transition-[opacity,background-color] duration-200 hover:bg-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:!opacity-0 group-hover/g:opacity-100 700:grid ${
        side === "left" ? "left-3 700:left-4" : "right-3 700:right-4"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
