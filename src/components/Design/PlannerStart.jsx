"use client";

import { useEffect, useRef } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import { PiArrowLeft, PiX } from "react-icons/pi";
import LayoutModel from "@/components/Design/LayoutModel";
import { feet, PLANNER_LAYOUTS } from "@/data/plannerLayouts";
import { ROOMS } from "@/data/start";

// The 3D planner's start (12-18, the user's point 4: "for it to be easier…
// if it's a kitchen or a bath or something else… be creative"). Over an
// empty planner: what are they designing (each room as a little model of
// it), then which layout is closest to theirs (data/plannerLayouts.js, as
// models too), or an empty room to draw themselves. The one picked goes in
// through the bridge; sizes, cabinets, windows and doors change after, and
// Undo empties it again. Shown when /design opens on an empty room (straight
// on the layouts with ?room=) and after Start over; never over a design.

// each room's card shows the layout that says it best
const FACE = { kitchen: "l-island", vanity: "double", closet: "walk-in-u", laundry: "side-by-side", office: "desk-books", ent: "towers" };
const EMPTY = { id: "empty", w: 120, d: 120, cabs: [] };
const NOUN = { kitchen: "kitchen", vanity: "bathroom", closet: "closet", laundry: "laundry room", office: "office", ent: "media wall" };

const CARD =
  "ps-card group flex flex-col overflow-hidden rounded-[20px] border border-line bg-white text-left transition-[border-color,box-shadow] duration-300 hover:border-bark hover:shadow-[0_22px_44px_-30px_rgb(42_33_27/0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45";
const WELL = "relative block aspect-[4/3] bg-stone";
const MODEL = "absolute inset-[7%] h-[86%] w-[86%] transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-1.5";
const ARROW =
  "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-stone text-ink transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:bg-bark group-hover:text-cream group-focus-visible:rotate-45 group-focus-visible:bg-bark group-focus-visible:text-cream 700:h-10 700:w-10";

const pieces = (l) => l.cabs.length;

export default function PlannerStart({ step, kind, canBack, onRoom, onLayout, onEmpty, onBack }) {
  const titleRef = useRef(null);
  // the title takes the focus with each step (a keyboard or a reader starts there)
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [step, kind]);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") onEmpty();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onEmpty]);

  const layouts = step === "layouts" ? (PLANNER_LAYOUTS[kind] ?? []) : [];

  return (
    <section aria-labelledby="ps-title" className="absolute inset-0 z-20 overflow-y-auto overscroll-contain bg-paper">
      <button
        type="button"
        onClick={onEmpty}
        className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full text-ink/70 transition-colors hover:bg-stone hover:text-ink 700:right-5 700:top-5"
        aria-label="Close, and start with an empty room"
      >
        <PiX className="h-5 w-5" aria-hidden="true" />
      </button>

      <div key={`${step}-${kind}`} className="step-in mx-auto w-full max-w-[1180px] px-5 pb-14 pt-7 550:px-8 700:pt-10 1080:px-10 1080:pt-14">
        {step === "layouts" && canBack && (
          <button
            type="button"
            onClick={onBack}
            className="-ml-2 mb-4 inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 font-display text-[12px] font-semibold uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
          >
            <PiArrowLeft className="h-4 w-4" aria-hidden="true" />
            Another room
          </button>
        )}
        <p className="pointer-events-none font-display text-[11.5px] font-semibold uppercase tracking-[0.22em] text-oak-deep">
          {step === "rooms" ? "Your 3D design" : "Start from a layout"}
        </p>
        <h2
          id="ps-title"
          ref={titleRef}
          tabIndex={-1}
          className="pointer-events-none mt-2 max-w-[22em] text-balance pr-12 font-display text-[26px] font-normal leading-[1.15] tracking-[-0.015em] text-muted outline-none 550:text-[30px] 1080:text-[34px]"
        >
          {step === "rooms" ? (
            <>
              What are you <span className="font-bold text-ink">designing?</span>
            </>
          ) : (
            <>
              Which layout is <span className="font-bold text-ink">closest to your {NOUN[kind] ?? "room"}?</span>
            </>
          )}
        </h2>
        <p className="pointer-events-none mt-2.5 max-w-[38em] text-pretty text-[15.5px] leading-relaxed text-muted 700:text-[16.5px]">
          {step === "rooms"
            ? "Pick a room and it opens with a layout made for it, ready to change."
            : "Close is enough. Every wall, size and cabinet can be changed once it's in."}
        </p>

        {step === "rooms" ? (
          <div className="mt-7 grid grid-cols-2 gap-2.5 550:gap-3.5 900:grid-cols-3 1280:grid-cols-4 1080:mt-9">
            {ROOMS.map((r, c) => {
              const lay = FACE[r.planner] ? PLANNER_LAYOUTS[r.planner].find((l) => l.id === FACE[r.planner]) : EMPTY;
              return (
                <button key={r.slug} type="button" onClick={() => onRoom(r.planner)} className={CARD} style={{ "--c": c }}>
                  <span className={WELL}>
                    <LayoutModel layout={lay} kind={r.planner} className={MODEL} />
                  </span>
                  <span className="flex items-center gap-3 px-3.5 py-3 550:px-4 550:py-3.5">
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[15px] font-bold leading-tight text-ink 550:text-[16.5px]">{r.title}</span>
                      <span className="mt-0.5 hidden text-[13.5px] leading-snug text-muted 550:block">{r.line}</span>
                    </span>
                    <span aria-hidden="true" className={`${ARROW} max-550:hidden`}>
                      <HiArrowUpRight className="h-4 w-4" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-3.5 550:grid-cols-2 1080:mt-9 1080:grid-cols-3">
            {layouts.map((l, c) => (
              <button key={l.id} type="button" onClick={() => onLayout(l)} className={CARD} style={{ "--c": c }}>
                <span className={WELL}>
                  <LayoutModel layout={l} kind={kind} className={MODEL} />
                </span>
                <Caption name={l.name} line={l.line} meta={`${feet(l.w)} × ${feet(l.d)} room · ${pieces(l)} ${pieces(l) === 1 ? "piece" : "pieces"}`} />
              </button>
            ))}
            <button type="button" onClick={onEmpty} className={CARD} style={{ "--c": layouts.length }}>
              <span className={WELL}>
                <LayoutModel layout={EMPTY} kind="other" className={MODEL} />
              </span>
              <Caption name="Empty room" line="Draw your own walls, then add cabinets" meta="Any size" />
            </button>
          </div>
        )}

        {step === "rooms" && (
          <button
            type="button"
            onClick={onEmpty}
            className="mt-7 text-[15px] font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-bark"
          >
            Or start with an empty room
          </button>
        )}
      </div>
    </section>
  );
}

function Caption({ name, line, meta }) {
  return (
    <span className="flex items-center gap-3 px-4 py-3.5 700:px-5 700:py-4">
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[16.5px] font-bold leading-tight text-ink 700:text-[18px]">{name}</span>
        <span className="mt-1 block text-pretty text-[14px] leading-snug text-muted">{line}</span>
        <span className="mt-2 block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-oak-deep">{meta}</span>
      </span>
      <span aria-hidden="true" className={ARROW}>
        <HiArrowUpRight className="h-4 w-4" />
      </span>
    </span>
  );
}
