"use client";

import { useEffect, useRef } from "react";
import LayoutModel from "@/components/Services/LayoutModel";
import Eyebrow from "@/components/UI/Eyebrow";
import PillButton from "@/components/UI/PillButton";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
import { PLANNER_LAYOUTS, feet } from "@/data/roomLayouts";

// The shapes the room usually takes (a room's page, under the hero), all of
// them at once on one sheet of drawings (12-20, the user: "I dont like
// sections… that you have to click on a thing to see the full picture";
// the first version listed them and showed the one picked). Each plate is a
// model of the room (Services/LayoutModel, from the planner's own sizes),
// its width and depth measured along its edges as a drawing is, its name,
// its size and what it's for. The plates are cells of one ruled sheet (the
// footer's title block is drawn the same way), not cards. As a plate comes
// into view its cabinets drop in and its measurements draw themselves;
// plates seen together go one after another.
//
// Desktop: the sheet in six columns, three plates a row and two to a row
// for the bigger rooms (the kitchen's five: 3 + 2; two: side by side).
// From 700 two a row, an odd last one across the sheet with its drawing
// beside its words; on a phone one a row, the drawing over the words.
// A plate's own width decides (container queries), not the window's.

// columns of six each plate takes from 1080, by how many there are
const SPANS = { 1: [6], 2: [3, 3], 3: [2, 2, 2], 4: [3, 3, 3, 3], 5: [2, 2, 2, 3, 3], 6: [2, 2, 2, 2, 2, 2] };
const SPAN = { 2: "1080:col-span-2", 3: "1080:col-span-3", 6: "1080:col-span-6" };
// what's counted as a cabinet (not appliances or mirrors)
const NOT_CABINETS = new Set(["fridge", "range", "dw", "hood", "mirror"]);

export default function Layouts({ kind, noun, title, line, notes = {}, className = "bg-stone" }) {
  const list = PLANNER_LAYOUTS[kind] ?? [];
  const sheet = useRef(null);

  // each plate plays once it's a third in view; plates seen together go in turn
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    const plates = [...el.querySelectorAll(".lm-plate")];
    const io = new IntersectionObserver(
      (entries) => {
        const fresh = entries
          .filter((e) => e.isIntersecting && !("play" in e.target.dataset))
          .map((e) => e.target)
          .sort((a, b) => plates.indexOf(a) - plates.indexOf(b));
        fresh.forEach((p, k) => {
          p.style.setProperty("--m", k);
          p.dataset.play = "";
          io.unobserve(p);
        });
      },
      { threshold: 0.33 },
    );
    plates.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, []);

  if (!list.length) return null;
  const spans = SPANS[list.length] ?? list.map(() => 2);
  const odd = list.length % 2 === 1;
  const cabinets = (l) => l.cabs.filter((c) => !NOT_CABINETS.has(c.type)).length;
  const design = `/design?room=${kind}`;

  return (
    <section className={className} aria-labelledby="layouts-title">
      <noscript
        dangerouslySetInnerHTML={{
          __html: "<style>.lm-plate .lm-part,.lm-plate .lm-dim text{opacity:1!important;animation:none!important}.lm-plate .lm-dim path{stroke-dashoffset:0!important;animation:none!important}</style>",
        }}
      />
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

          <ul
            ref={sheet}
            className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-px overflow-hidden rounded-[24px] border border-line bg-line 700:mt-14 700:grid-cols-2 1080:grid-cols-6"
          >
            {list.map((l, i) => {
              const across = odd && i === list.length - 1;
              const n = cabinets(l);
              return (
                <li
                  key={l.id}
                  className={`lm-plate @container bg-paper ${SPAN[spans[i]] ?? "1080:col-span-2"} ${across ? "700:col-span-2" : ""}`}
                >
                  {/* the drawing over the words; the odd last one across a
                      tablet's sheet beside them */}
                  <div className={`flex h-full flex-col p-5 @min-[420px]:p-6 ${across ? "700:max-1080:grid 700:max-1080:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] 700:max-1080:items-center 700:max-1080:gap-8" : ""}`}>
                    <div className={`relative aspect-[16/10] @min-[420px]:aspect-[4/3] @min-[560px]:aspect-[2/1] ${across ? "700:max-1080:aspect-[4/3]" : ""}`}>
                      <LayoutModel layout={l} kind={kind} dims className="lm-model absolute inset-0 h-full w-full" />
                    </div>
                    <div className={`pointer-events-none mt-4 min-w-0 border-t border-line pt-4 @min-[420px]:mt-5 @min-[420px]:pt-5 ${across ? "700:max-1080:mt-0 700:max-1080:border-t-0 700:max-1080:pt-0" : ""}`}>
                      <h3 className="font-title text-[21px] font-[500] leading-[1.15] tracking-[-0.01em] text-ink @min-[420px]:text-[24px]">{l.name}</h3>
                      <p className="mt-1.5 font-display text-[10.5px] font-semibold uppercase tracking-[0.14em] text-oak-deep tabular-nums @min-[420px]:mt-2 @min-[420px]:text-[11.5px]">
                        {feet(l.w)} × {feet(l.d)} room, {n} {n === 1 ? "cabinet" : "cabinets"}
                      </p>
                      <p className="mt-2.5 max-w-[34em] text-pretty text-[15px] leading-[1.6] text-muted @min-[420px]:mt-3 @min-[420px]:text-[16px] @min-[420px]:leading-relaxed">{notes[l.id] ?? l.line}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 700:mt-10">
            <PillButton look="bark" href={design} data-name="3D planner">
              Draw my {noun} in 3D
            </PillButton>
            <p className="pointer-events-none max-w-[22em] text-[15px] leading-snug text-muted">Free, on a computer or a phone, with an estimate as you go.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
