"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { EDGE, WRAP } from "@/components/UI/wrap";

// The Projects page's top (12-10, the user: "a hero… it does not have to
// cover the whole screen… think of something creative"): a wall of his own
// photos, every job's, in columns that come together as the page opens
// (alternate ones from above and below), then drift apart a little as the
// page scrolls. The title comes as they settle. The photos are decoration
// here (the jobs are listed under it), so they're hidden from screen readers.

const COLS = 5; // 3 on a phone, 4 on a tablet: the last ones hide
const TALL = 6.2; // each column at least this many column-widths tall
const OFFSET = [0.42, 0.08, 0.6, 0.24, 0.5]; // where each column starts, above the top
const SPEED = [0.16, -0.1, 0.22, -0.06, 0.12]; // how it drifts as the page scrolls

// the photos dealt into columns, each to the shortest, repeated until
// every column is tall enough
function columnsOf(photos) {
  const cols = Array.from({ length: COLS }, () => ({ items: [], h: 0 }));
  if (!photos.length) return cols;
  for (let i = 0; cols.some((c) => c.h < TALL) && i < 400; i++) {
    const c = cols.reduce((a, b) => (b.h < a.h ? b : a));
    const p = photos[i % photos.length];
    c.items.push({ ...p, key: `${p.src}-${i}` });
    c.h += p.h / p.w + 0.06;
  }
  return cols;
}

export default function ProjectsHero({ photos, count }) {
  const cols = columnsOf(photos);
  const root = useRef(null);

  // the drift: each column at its own speed while the top is in view
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current;
    const drifts = [...el.querySelectorAll("[data-drift]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const h = el.offsetHeight;
      const y = Math.min(Math.max(window.scrollY, 0), h);
      drifts.forEach((d, i) => {
        d.style.transform = `translate3d(0, ${(SPEED[i] * y).toFixed(1)}px, 0)`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={root} className="relative h-[clamp(540px,calc(82*var(--svh)),860px)] overflow-hidden bg-[#100c09] text-cream" aria-labelledby="projects-title">
      {/* the wall, a little wider than the window so its edges are cut */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-[8%] -right-[8%] flex gap-2 700:gap-3 1440:gap-4">
        {cols.map((col, i) => (
          <div
            key={i}
            className={`wall-col min-w-0 flex-1 ${i >= 3 ? "hidden 700:block" : ""} ${i >= 4 ? "700:max-1080:hidden" : ""}`}
            style={{ "--i": i, "--from": i % 2 ? "-14%" : "16%" }}
          >
            <div data-drift className="flex flex-col gap-2 will-change-transform 700:gap-3 1440:gap-4" style={{ marginTop: `-${OFFSET[i] * 100}%` }}>
              {col.items.map((p, n) => (
                <div key={p.key} className="relative overflow-hidden rounded-[10px] bg-[#1d1813] 700:rounded-[14px]" style={{ aspectRatio: `${p.w} / ${p.h}` }}>
                  <Image
                    src={p.src}
                    alt=""
                    fill
                    sizes="(min-width: 1080px) 21vw, (min-width: 700px) 27vw, 36vw"
                    loading={n < 3 ? "eager" : "lazy"}
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* the shade the words stand on: up from the foot and in from the
          left, a little at the top under the navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(16_12_9/0.96)_0%,rgb(16_12_9/0.82)_26%,rgb(16_12_9/0.22)_58%,rgb(16_12_9/0.4)_100%),linear-gradient(to_right,rgb(16_12_9/0.7)_0%,rgb(16_12_9/0.25)_45%,rgb(16_12_9/0)_75%)]"
      />

      <div className={`absolute inset-x-0 bottom-0 ${EDGE} pb-10 700:pb-14 1440:pb-16`}>
        <div className={`${WRAP} grid gap-5 1080:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] 1080:items-end 1080:gap-12 1440:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]`}>
          <h1
            id="projects-title"
            className="flex items-start font-display text-[72px] font-light leading-[0.9] tracking-[-0.04em] 400:text-[80px] 700:text-[120px] 1080:text-[140px] 1440:text-[168px]"
          >
            <span className="hero-mask">
              <span className="hero-line" style={{ "--d": "700ms" }}>
                Projects
              </span>
            </span>
            {/* how many, beside the word: after it, outside its mask */}
            <span aria-hidden="true" className="hero-rise ml-[0.08em] mt-[0.12em] text-[0.17em] font-medium tracking-normal text-oak" style={{ "--d": "1250ms" }}>
              {count}
            </span>
          </h1>
          <p className="hero-rise max-w-[30em] text-pretty text-[16.5px] leading-relaxed text-cream/80 700:text-[18px] 1080:pb-4" style={{ "--d": "950ms" }}>
            Kitchens, closets and vanities we&apos;ve built in our shop and installed around Los Angeles.
          </p>
        </div>
      </div>
    </section>
  );
}
