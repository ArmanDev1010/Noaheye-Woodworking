"use client";

import { useEffect, useRef, useState } from "react";
import LayoutModel from "@/components/Services/LayoutModel";
import Eyebrow from "@/components/UI/Eyebrow";
import PillButton from "@/components/UI/PillButton";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { PLANNER_LAYOUTS, feet } from "@/data/roomLayouts";

// The shapes the room usually takes (a room's page, under the hero): the
// layouts as a list beside a large model of the one picked, its cabinets
// coming in one after another (Services/LayoutModel, drawn from the
// planner's own sizes). Every layout's name, size and note are in the page
// (for search too); the picked one opens. On a phone the model sits above
// the list, every layout on the screen (the user, 12-18: no row sliding
// sideways). The model first builds once the section is a third in view.
export default function Layouts({ kind, noun, title, line, notes = {}, className = "bg-stone" }) {
  const list = PLANNER_LAYOUTS[kind] ?? [];
  const [pick, setPick] = useState(list[0]?.id);
  const [seen, setSeen] = useState(false);
  const stage = useRef(null);
  const picked = list.find((l) => l.id === pick) ?? list[0];

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!picked) return null;
  const size = (l) => `${feet(l.w)} × ${feet(l.d)} room`;
  const pieces = (l) => l.cabs.filter((c) => !["fridge", "range", "dw", "hood", "mirror"].includes(c.type)).length;
  const design = `/design?room=${kind}`;

  return (
    <section className={className} aria-labelledby="layouts-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 1080:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] 1080:items-end 1080:gap-14">
            <div>
              <Eyebrow>Layouts</Eyebrow>
              <h2 id="layouts-title" className={`pointer-events-none mt-4 max-w-[13em] text-ink ${TITLE}`}>
                {title}
              </h2>
            </div>
            <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:mb-1.5">{line}</p>
          </div>

          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 700:mt-14 1080:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] 1080:gap-10 1440:gap-14">
            {/* the model of the one picked */}
            <div ref={stage} className="1080:order-2">
              <div className="relative overflow-hidden rounded-[24px] border border-line bg-paper 1080:sticky 1080:top-[104px]">
                <div className="pointer-events-none flex items-center justify-between gap-4 border-b border-line px-5 py-3.5 font-display text-[11px] font-semibold uppercase tracking-[0.2em] 550:px-6">
                  <span className="flex min-w-0 items-center gap-3">
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rotate-45 bg-oak" />
                    <span className="truncate text-ink">{picked.name}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">{size(picked)}</span>
                </div>
                <div className="relative aspect-[4/3] 1080:aspect-[16/12]">
                  {seen && (
                    <LayoutModel
                      key={picked.id}
                      layout={picked}
                      kind={kind}
                      className="lm-play absolute inset-0 h-full w-full p-[5%] 1080:p-[6%]"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* the layouts */}
            <div className="1080:order-1">
              <ul className="border-t border-ink/12">
                {list.map((l, i) => {
                  const on = l.id === picked.id;
                  return (
                    <li key={l.id} className="border-b border-ink/12">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setPick(l.id)}
                        className="group flex w-full cursor-pointer items-start gap-4 py-5 text-left outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/45 700:gap-5 700:py-6"
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border font-display text-[12.5px] font-semibold tabular-nums transition-colors duration-300 700:h-10 700:w-10 ${
                            on ? "border-bark bg-bark text-oak" : "border-ink/15 text-muted group-hover:border-bark/40"
                          }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="pointer-events-none min-w-0 flex-1">
                          <span className={`block font-title text-[23px] font-[500] leading-[1.15] tracking-[-0.01em] transition-colors duration-300 700:text-[26px] ${on ? "text-ink" : "text-ink/70 group-hover:text-ink"}`}>
                            {l.name}
                          </span>
                          <span className="mt-1.5 block font-display text-[11.5px] font-semibold uppercase tracking-[0.14em] text-muted tabular-nums 700:text-[12px]">
                            {size(l)}, {pieces(l)} {pieces(l) === 1 ? "piece" : "pieces"}
                          </span>
                          {/* every note in the page; the picked one open */}
                          <span className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-soft)] ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                            <span className="overflow-hidden">
                              <span className="block max-w-[32em] pt-2 text-pretty text-[16px] leading-relaxed text-muted 700:text-[17px]">{notes[l.id] ?? l.line}</span>
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <PillButton look="bark" href={design} data-name="3D planner">
                  Draw my {noun} in 3D
                </PillButton>
                <p className="pointer-events-none max-w-[22em] text-[15px] leading-snug text-muted">Free, on a computer or a phone, with an estimate as you go.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
