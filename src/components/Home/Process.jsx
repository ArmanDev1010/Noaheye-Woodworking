"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ProcessDrawing from "@/components/Home/ProcessDrawing";
import { processOf } from "@/data/process";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";

// How a job goes, from the first call to the install (12-11). Vista's way
// (the user liked its process): the steps down one side, a drawing held in
// view beside them (above them on a phone) that follows the step at the
// window's middle. The drawing (Home/ProcessDrawing, 12-16: flat but
// isometric, "2d but it has 3d aspect") is the kitchen the questions build
// going through the job: the room, measured, drawn, built as bare boxes in
// the shop, then installed (handleless, walnut). A rail fills down to the
// step being read. The words are ours, his to check.
// 12-20 (the user: "For every service… that section is the same texts same
// kitchen same everything. Lets tailor that section specifically to that
// service"; "We do every step ourselves" out, "make it so people understand
// what that section is"): the title, the steps and the drawing are the
// page's room's (data/process.js): a closet's page tells a closet's job and
// draws a closet going through it. The homepage and the town pages tell it
// for any room, with the kitchen drawn.

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Under 1080px the drawing is held above the steps: the next step lights as
// the last line of the one before it reaches the drawing's foot (LEAD px
// before), so the step left uncovered is always the lit one.
const LEAD = 20;

// a word with a hyphen ("built-ins") stays whole in a title
const whole = (text) =>
  text.split(" ").map((w, i) => (
    <span key={i}>
      {i > 0 && " "}
      {w.includes("-") ? <span className="whitespace-nowrap">{w}</span> : w}
    </span>
  ));

export default function Process({ room = null }) {
  const { title, steps: STEPS } = processOf(room);
  const [on, setOn] = useState(0);
  const [live, setLive] = useState(false);
  const items = useRef([]);
  const list = useRef(null);
  const fill = useRef(null);
  const stage = useRef(null);

  // which step is being read. From 1080px (the drawing beside the steps) the
  // one crossing the window's middle. Under it (the drawing above them) the
  // first one the drawing doesn't cover, measured from where the drawing
  // really ends: a share of the window's height put that line elsewhere on
  // an iPhone than in a desktop browser (Safari counts its window
  // differently), so a step was lit only after it had gone under the
  // drawing (12-19, the user's phone; Chrome's phone view was right).
  useEffect(() => {
    setLive(true);
    const wide = window.matchMedia("(min-width: 1080px)");
    let f = 0;
    const pick = () => {
      f = 0;
      const els = items.current;
      let next = 0;
      if (wide.matches) {
        const line = window.innerHeight * 0.52;
        els.forEach((el, i) => {
          if (el && el.getBoundingClientRect().top <= line) next = i;
        });
      } else {
        const edge = stage.current?.getBoundingClientRect().bottom ?? 0;
        // each step's words (its first child), not the space under them
        for (let i = 0; i < els.length - 1; i++) {
          const words = els[i]?.firstElementChild;
          if (words && words.getBoundingClientRect().bottom <= edge + LEAD) next = i + 1;
        }
      }
      setOn(next);
    };
    const soon = () => {
      if (!f) f = requestAnimationFrame(pick);
    };
    pick();
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    wide.addEventListener("change", soon);
    return () => {
      cancelAnimationFrame(f);
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      wide.removeEventListener("change", soon);
    };
  }, []);

  // the rail, from the first step's mark to the last, filled down to the
  // one being read (each mark's middle measured where it's laid out)
  useIsoLayout(() => {
    const set = () => {
      const marks = items.current.map((li) => {
        const dot = li?.querySelector("[data-mark]");
        return li && dot ? li.offsetTop + dot.parentElement.offsetTop + dot.offsetTop + dot.offsetHeight / 2 : 0;
      });
      const span = marks[marks.length - 1] - marks[0];
      if (!fill.current || !list.current) return;
      list.current.style.setProperty("--rail-top", `${marks[0]}px`);
      list.current.style.setProperty("--rail", `${span}px`);
      fill.current.style.transform = `scaleY(${span ? (marks[on] - marks[0]) / span : 0})`;
    };
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, [on]);

  return (
    <section className="bg-paper" aria-labelledby="process-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] 1080:grid-cols-[minmax(0,6.4fr)_minmax(0,5.6fr)] 1080:gap-x-16 1440:gap-x-24">
            <div className="1080:col-start-2 1080:row-start-1">
              <Eyebrow>How it works</Eyebrow>
              <h2
                id="process-title"
                className={`pointer-events-none mt-4 max-w-[13em] text-balance text-ink ${TITLE}`}
              >
                {whole(title)}
              </h2>
            </div>

            {/* the drawing, held in view (in the window's middle from 1080px) */}
            <div ref={stage} className="sticky top-[76px] z-10 -mx-1 mt-8 bg-paper px-1 pb-4 pt-3 700:top-[84px] 1080:col-start-1 1080:row-span-2 1080:row-start-1 1080:mx-0 1080:mt-0 1080:h-fit 1080:self-start 1080:px-0 1080:pb-0 1080:pt-0 1080:top-[max(104px,calc(50*var(--svh)-13.9vw))]">
              <div className="relative h-[clamp(220px,58vw,320px)] overflow-hidden rounded-[20px] bg-stone 1080:aspect-[16/11] 1080:h-auto 1080:rounded-[24px]">
                <ProcessDrawing phase={on} room={room} className="pointer-events-none absolute inset-0 h-full w-full p-[3%]" />
              </div>
            </div>

            <ol ref={list} className="relative mt-4 1080:col-start-2 1080:row-start-2 1080:mt-6">
              {/* the rail */}
              <span aria-hidden="true" className="pointer-events-none absolute left-[21px] top-[var(--rail-top,0px)] h-[var(--rail,0px)] w-[2px] bg-line 700:left-[23px]" />
              <span
                ref={fill}
                aria-hidden="true"
                className="pointer-events-none absolute left-[21px] top-[var(--rail-top,0px)] h-[var(--rail,0px)] w-[2px] origin-top bg-oak transition-transform duration-700 ease-[var(--ease-out-soft)] 700:left-[23px]"
                style={{ transform: "scaleY(0)" }}
              />
              {STEPS.map((s, i) => {
                const reached = i <= on;
                const dim = live && i !== on;
                return (
                  <li
                    key={s.title}
                    ref={(el) => (items.current[i] = el)}
                    data-i={i}
                    aria-current={live && i === on ? "step" : undefined}
                    className="pointer-events-none relative pb-[clamp(56px,14svh,110px)] pl-16 last:pb-2 700:pl-[76px] 1080:flex 1080:min-h-[max(340px,38svh)] 1080:flex-col 1080:justify-center 1080:pb-0"
                  >
                    <div className="relative">
                      {/* its number in a circle, as Vista's (12-12, the user) */}
                      <span
                        data-mark
                        aria-hidden="true"
                        className={`absolute -left-16 -top-[7px] grid h-11 w-11 place-items-center rounded-full border font-display text-[14px] font-semibold tabular-nums transition-colors duration-500 700:-left-[76px] 700:-top-[8px] 700:h-12 700:w-12 700:text-[15px] 1080:top-1/2 1080:-mt-6 ${
                          reached && live ? "border-oak bg-oak text-ink" : "border-line bg-paper text-muted"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className={`transition-opacity duration-500 ${dim ? "opacity-35" : "opacity-100"}`}>
                        <h3 className="font-title text-[26px] font-[500] leading-[1.15] tracking-[-0.01em] text-ink 700:text-[30px] 1440:text-[34px]">
                          {s.title}
                        </h3>
                        <p className="mt-3 max-w-[30em] text-pretty text-[16px] leading-relaxed text-muted 700:text-[17px]">{s.line}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
