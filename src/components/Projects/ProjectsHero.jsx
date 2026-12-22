"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, WRAP } from "@/components/UI/wrap";

// The Projects page's top: a wall of his own photos, every job's, cut as
// leaning parallelograms with sharp corners (12-10, second round, from the
// user's sketch: "the corners… sharp not rounded… different sizes but dont
// make the smallest that small"), in columns of a little different widths
// that come together as the page opens (alternate ones from above and
// below, along their lean) and drift apart a little as the page scrolls.
// Under it, on the dark that rises from the foot: the title with Los Angeles
// in it, a line, and facts about the work (Vista's row, the user: "under the
// title… different facts").
//
// How the lean works: the whole wall is skewed; each photo inside its tile
// is skewed back and widened by the tile's lean, so the photos stand
// straight. The photos are decoration here (the jobs are listed under it),
// hidden from screen readers.

const LEAN = 15; // degrees
const T = Math.tan((LEAN * Math.PI) / 180);
// past each side of the window: half the lean of the section's height, and a little
const SIDE = `calc(var(--hh) * ${(-T / 2).toFixed(4)} - 4%)`;
const COLS = 6; // 3 on a phone, 4 on a tablet, 5 to 1280: the last ones hide
const WIDTH = [1.08, 0.9, 1.14, 0.95, 1.04, 0.92]; // each column's share
const OFFSET = [0.5, 0.12, 0.72, 0.3, 0.58, 0.2]; // where each starts, above the top, in its widths
const SPEED = [0.14, -0.09, 0.2, -0.05, 0.11, -0.12]; // how it drifts as the page scrolls
const TALL = 6; // each column at least this many widths tall
// a tile's height over its width: landscape photos a little under square,
// portrait ones a little over, nudged in turn so no two neighbors match
const SHAPE = { flat: 0.86, tall: 1.2 };
const NUDGE = [1, 0.93, 1.07, 0.97, 1.04];

function columnsOf(photos) {
  const cols = Array.from({ length: COLS }, () => ({ items: [], h: 0 }));
  if (!photos.length) return cols;
  for (let i = 0; cols.some((c) => c.h < TALL) && i < 400; i++) {
    const c = cols.reduce((a, b) => (b.h < a.h ? b : a));
    const p = photos[i % photos.length];
    const r = (p.h > p.w ? SHAPE.tall : SHAPE.flat) * NUDGE[i % NUDGE.length];
    c.items.push({ ...p, r, key: `${p.src}-${i}` });
    c.h += r + 0.04;
  }
  return cols;
}

const HIDE = ["", "", "", "hidden 700:block", "hidden 1080:block", "hidden 1280:block"];

export default function ProjectsHero({ photos, facts }) {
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
    <section
      ref={root}
      className="relative h-[var(--hh)] overflow-hidden bg-[#100c09] text-cream [--hh:max(560px,calc(100*var(--svh)))]"
      aria-labelledby="projects-title"
    >
      {/* the wall, leaning, wider than the window by its lean so its sides
          are cut by the window's edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 flex select-none gap-1.5 700:gap-2 1440:gap-2.5"
        style={{ left: SIDE, right: SIDE, transform: `skewX(-${LEAN}deg)` }}
      >
        {cols.map((col, i) => (
          <div
            key={i}
            className={`wall-col min-w-0 ${HIDE[i]}`}
            style={{ flex: `${WIDTH[i]} 1 0%`, "--i": i, "--from": i % 2 ? "-14%" : "16%" }}
          >
            <div data-drift className="flex flex-col gap-1.5 will-change-transform 700:gap-2 1440:gap-2.5" style={{ marginTop: `-${OFFSET[i] * 100}%` }}>
              {col.items.map((p, n) => (
                <div key={p.key} className="relative overflow-hidden bg-[#1d1813]" style={{ aspectRatio: `1 / ${p.r.toFixed(3)}` }}>
                  {/* straightened: skewed back and widened by the tile's lean */}
                  <div className="absolute inset-y-0" style={{ left: `-${((p.r * T) / 2) * 100 + 1}%`, right: `-${((p.r * T) / 2) * 100 + 1}%`, transform: `skewX(${LEAN}deg)` }}>
                    <Image
                      src={p.src}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 22vw, (min-width: 1080px) 26vw, (min-width: 700px) 32vw, 48vw"
                      loading={n < 3 ? "eager" : "lazy"}
                      className="object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* the dark the words stand on: up from the foot, in from the left, a
          little at the top under the navbar, and most of all round the words
          themselves (12-10, the user: the title was hard to read) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_62%_at_16%_74%,rgb(16_12_9/0.72)_0%,rgb(16_12_9/0.5)_45%,rgb(16_12_9/0)_100%),linear-gradient(to_top,rgb(16_12_9/0.97)_0%,rgb(16_12_9/0.9)_26%,rgb(16_12_9/0.6)_46%,rgb(16_12_9/0.16)_70%,rgb(16_12_9/0.45)_100%),linear-gradient(to_right,rgb(16_12_9/0.6)_0%,rgb(16_12_9/0.2)_48%,rgb(16_12_9/0)_72%)] max-700:bg-[radial-gradient(ellipse_120%_60%_at_30%_76%,rgb(16_12_9/0.7)_0%,rgb(16_12_9/0)_100%),linear-gradient(to_top,rgb(16_12_9/0.97)_0%,rgb(16_12_9/0.9)_34%,rgb(16_12_9/0.55)_56%,rgb(16_12_9/0.15)_78%,rgb(16_12_9/0.45)_100%)]"
      />

      <div className={`pointer-events-none absolute inset-x-0 bottom-0 ${EDGE} pb-9 700:pb-12 1440:pb-14`}>
        <div className={WRAP}>
          <Eyebrow dark className="hero-rise mb-4 700:mb-5 [text-shadow:0_1px_10px_rgb(16_12_9/0.6)]" style={{ "--d": "520ms" }}>
            Our work
          </Eyebrow>
          <h1
            id="projects-title"
            className="max-w-[15em] font-title text-[length:min(9vw,37px)] font-[450] leading-[1.08] tracking-[-0.015em] [text-shadow:0_2px_28px_rgb(16_12_9/0.55),0_1px_3px_rgb(16_12_9/0.4)] 700:text-[47px] 1080:text-[54px] 1440:text-[63px]"
          >
            {/* two rows on a phone too (12-22): "projects" goes down to
                the place's row there, "Cabinet & closet / projects in Los Angeles" */}
            <span className="hero-mask">
              <span className="hero-line" style={{ "--d": "650ms" }}>
                Cabinet &amp; closet<span className="max-700:hidden"> projects</span>
              </span>
            </span>{" "}
            <span className="hero-mask">
              <span className="hero-line" style={{ "--d": "760ms" }}>
                <span className="700:hidden">projects </span>in <em className="font-[450] italic tracking-[-0.01em] text-oak">Los Angeles</em>
              </span>
            </span>
          </h1>
          <p className="hero-rise mt-4 max-w-[34em] text-pretty text-[17.5px] leading-[1.55] text-cream/90 [text-shadow:0_1px_14px_rgb(16_12_9/0.6)] 700:mt-5 700:text-[19px] 1440:text-[20px]" style={{ "--d": "950ms" }}>
            Kitchens, closets and vanities, each one made to measure in our own shop and installed by our team.
          </p>

          {/* the facts as the room pages' heroes have them (12-22, the user:
              "too large, maybe lets do like the othr page facts"): small,
              under a hairline, each in its own cell from 700px with a
              hairline between them; `wide` takes a phone's row whole */}
          {facts.length > 0 && (
            <div className="hero-rise mt-8 border-t border-cream/15 pt-4 700:mt-10 700:pt-5" style={{ "--d": "1150ms" }}>
              <dl className="pointer-events-none grid grid-cols-2 gap-x-8 gap-y-5 700:flex 700:flex-wrap 700:gap-x-0 700:gap-y-4">
                {facts.map((f) => (
                  <div key={f.label} className={`min-w-0 ${f.wide ? "col-span-2" : ""} 700:border-l 700:border-cream/15 700:px-6 700:first:border-l-0 700:first:pl-0 900:px-9 1080:px-12 1440:px-16`}>
                    <dt className="font-display text-[10.5px] font-semibold uppercase tracking-[0.18em] text-cream/55 700:text-[11px]">{f.label}</dt>
                    <dd className="mt-1 font-display text-[15px] font-normal leading-tight tabular-nums text-cream 700:text-[16px] 1440:text-[17px]">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
