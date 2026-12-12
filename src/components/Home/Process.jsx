"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import BuildStage from "@/components/Start/BuildStage";
import { EDGE, SECTION, WRAP } from "@/components/UI/wrap";

// How a job goes, from the first call to the install (12-11). Vista's way
// (the user liked its process): the steps down one side, a drawing held in
// view beside them (above them on a phone) that follows the step at the
// window's middle. The drawing is the Start dialog's kitchen
// (Start/BuildStage) going through the job: the wall and its window, where
// the cabinets will go, drawn, built as bare boxes in the shop, then
// installed with their doors (handleless, walnut). A rail fills down to the
// step being read. The words are ours, his to check.
const STEPS = [
  {
    title: "Tell us about your room",
    line: "Answer a few questions, send a design from the 3D planner, or just call. We call you back to talk it through.",
    draw: { phase: "room" },
  },
  {
    title: "A free measure at your home",
    line: "We come to you, measure every wall and look at how you'll use the room.",
    draw: { phase: "dashed" },
  },
  {
    title: "Drawings and your price",
    line: "We draw every cabinet to your measurements and send you the drawings with a price for the whole job.",
    draw: { phase: "lines" },
  },
  {
    title: "Cut and built in our shop",
    line: "Each part is cut on our CNC from those drawings, then assembled in our Los Angeles shop.",
    draw: { phase: "built" },
  },
  {
    title: "Delivered and installed",
    line: "We bring it to your home, set it level and fit it to your walls.",
    draw: { phase: "built", style: "gola", finish: "walnut" },
  },
];

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Process() {
  const [on, setOn] = useState(0);
  const [live, setLive] = useState(false);
  const items = useRef([]);
  const list = useRef(null);
  const fill = useRef(null);

  // the step crossing the window's middle (a little lower on a phone, where
  // the drawing takes the top)
  useEffect(() => {
    setLive(true);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setOn(Number(e.target.dataset.i));
      },
      { rootMargin: "-52% 0px -47% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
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

  const d = STEPS[on].draw;
  return (
    <section className="bg-paper" aria-labelledby="process-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] 1080:grid-cols-[minmax(0,6.4fr)_minmax(0,5.6fr)] 1080:gap-x-16 1440:gap-x-24">
            <h2
              id="process-title"
              className="pointer-events-none max-w-[12em] text-balance font-display text-[34px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[46px] 1080:col-start-2 1080:row-start-1 1440:text-[54px]"
            >
              From the first call to the install
            </h2>

            {/* the drawing, held in view (in the window's middle from 1080px) */}
            <div className="sticky top-[76px] z-10 -mx-1 mt-8 bg-paper px-1 pb-4 pt-3 700:top-[84px] 1080:col-start-1 1080:row-span-2 1080:row-start-1 1080:mx-0 1080:mt-0 1080:h-fit 1080:self-start 1080:px-0 1080:pb-0 1080:pt-0 1080:top-[max(104px,calc(50*var(--svh)-13.9vw))]">
              <div className="relative h-[clamp(190px,52vw,300px)] overflow-hidden rounded-[20px] bg-stone 1080:aspect-[16/10] 1080:h-auto 1080:rounded-[24px]">
                <BuildStage room="kitchen" uid="process" {...d} className="pointer-events-none absolute inset-0 h-full w-full p-[5%] 1080:p-[5%]" />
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
                        <h3 className="font-display text-[24px] font-medium leading-tight tracking-[-0.02em] text-ink 700:text-[28px] 1440:text-[32px]">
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
