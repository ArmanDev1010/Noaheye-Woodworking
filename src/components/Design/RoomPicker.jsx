"use client";

import { useEffect, useRef } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import { PiSquaresFour, PiX } from "react-icons/pi";
import LayoutModel from "@/components/Services/LayoutModel";
import { PLANNER_LAYOUTS } from "@/data/roomLayouts";

// What the planner is for (12-20, the user: "when people go into the
// planner we ask them what are you designing… After they pick, the options
// they would have would be tailored to that room"). Over the planner when it
// opens empty (not with ?room=, a design being opened, or a design already
// there) and after Start over; from the bar's room button to change it later.
// Each room is a card with a little model of it; picking one gives the
// planner that room's list of cabinets and appliances (the bridge's room
// kits: a laundry room gets a washer and a dryer, a bathroom its vanities
// and mirrors). Nothing is placed for them (a ready layout was tried 12-18
// and taken back). Changing the room later keeps what's drawn.

// the planner's room kinds, as the website names them
export const ROOM_KINDS = [
  { kind: "kitchen", name: "Kitchen", short: "Kitchen", line: "Appliances, and base, wall and tall cabinets", face: "l-island" },
  { kind: "vanity", name: "Bathroom vanity", short: "Bathroom", line: "Vanities, sinks, mirrors and linen towers", face: "double" },
  { kind: "closet", name: "Closet", short: "Closet", line: "Hanging, shelves, drawers and dresser islands", face: "walk-in-u" },
  { kind: "laundry", name: "Laundry room", short: "Laundry", line: "A washer, a dryer, a sink and cabinets round them", face: "side-by-side" },
  { kind: "ent", name: "Built-ins & bars", short: "Built-ins", line: "TV walls, bars, a beverage fridge and shelves", face: "towers" },
  { kind: "office", name: "Home office", short: "Office", line: "Desk drawers, shelves and storage", face: "desk-books" },
  { kind: "other", name: "Something else", short: "Other", line: "Every cabinet we make, in an empty room", face: null },
];
export const kindName = (kind, short = false) => {
  const k = ROOM_KINDS.find((r) => r.kind === kind);
  return k ? (short ? k.short : k.name) : "";
};

const CARD =
  "rp-card group relative flex flex-col overflow-hidden rounded-[20px] border bg-white text-left transition-[border-color,box-shadow] duration-300 hover:border-bark hover:shadow-[0_22px_44px_-30px_rgb(42_33_27/0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45";
const ARROW =
  "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-stone text-ink transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:bg-bark group-hover:text-cream group-focus-visible:rotate-45 group-focus-visible:bg-bark group-focus-visible:text-cream";

// `current`: the room's kind now (marked when changing it); `changing`:
// opened from the bar (what's drawn stays)
export default function RoomPicker({ current, changing, onPick, onClose }) {
  const titleRef = useRef(null);
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const rooms = ROOM_KINDS.filter((r) => r.face);
  const other = ROOM_KINDS.find((r) => r.kind === "other");

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="rp-title"
      className="absolute inset-0 z-20 overflow-y-auto overscroll-contain bg-paper"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full text-ink/70 transition-colors hover:bg-stone hover:text-ink 700:right-5 700:top-5"
        aria-label={changing ? "Close, and keep the room as it is" : `Close, and start with a ${kindName(current).toLowerCase() || "kitchen"}`}
      >
        <PiX className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="mx-auto w-full max-w-[1080px] px-5 pb-12 pt-7 550:px-8 700:pt-10 1080:px-10 1080:pt-12">
        <h2
          id="rp-title"
          ref={titleRef}
          tabIndex={-1}
          className="pointer-events-none max-w-[22em] text-balance pr-12 font-display text-[26px] font-normal leading-[1.15] tracking-[-0.015em] text-muted outline-none 550:text-[30px] 1080:text-[34px]"
        >
          What are you <span className="font-bold text-ink">designing?</span>
        </h2>
        <p className="pointer-events-none mt-2.5 max-w-[36em] text-pretty text-[15.5px] leading-relaxed text-muted 700:text-[16.5px]">
          {changing
            ? "What's drawn stays as it is. What you can add changes to suit the room."
            : "Pick a room, and the planner gives you the cabinets and appliances made for it."}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2.5 550:gap-3.5 700:mt-8 700:grid-cols-3">
          {rooms.map((r, c) => {
            const now = changing && r.kind === current;
            const layout = PLANNER_LAYOUTS[r.kind]?.find((l) => l.id === r.face);
            return (
              <button
                key={r.kind}
                type="button"
                onClick={() => onPick(r.kind)}
                aria-current={now ? "true" : undefined}
                className={`${CARD} ${now ? "border-bark ring-1 ring-bark" : "border-line"}`}
                style={{ "--c": c }}
              >
                <span className="relative block aspect-[4/3] bg-stone">
                  {layout && (
                    <LayoutModel
                      layout={layout}
                      kind={r.kind}
                      className="absolute inset-[7%] h-[86%] w-[86%] transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-1.5"
                    />
                  )}
                  {now && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-bark px-2.5 py-1 font-display text-[10.5px] font-semibold uppercase tracking-[0.16em] text-cream">
                      Now
                    </span>
                  )}
                </span>
                <span className="flex flex-1 items-center gap-3 px-3.5 py-3 550:px-4 550:py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[15px] font-bold leading-tight text-ink 550:text-[16.5px]">{r.name}</span>
                    <span className="mt-1 block text-[13px] leading-snug text-muted 550:text-[14px]">{r.line}</span>
                  </span>
                  <span aria-hidden="true" className={`${ARROW} max-550:hidden`}>
                    <HiArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* anything else: every list, as his planner had them */}
        <button
          type="button"
          onClick={() => onPick(other.kind)}
          aria-current={changing && current === other.kind ? "true" : undefined}
          className={`${CARD} mt-2.5 w-full flex-row items-center gap-3.5 px-3.5 py-3 550:mt-3.5 550:gap-4 550:px-4 ${changing && current === other.kind ? "border-bark ring-1 ring-bark" : "border-line"}`}
          style={{ "--c": rooms.length }}
        >
          <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] bg-stone text-ink/75">
            <PiSquaresFour className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[15px] font-bold leading-tight text-ink 550:text-[16.5px]">{other.name}</span>
            <span className="mt-1 block text-[13px] leading-snug text-muted 550:text-[14px]">{other.line}</span>
          </span>
          <span aria-hidden="true" className={ARROW}>
            <HiArrowUpRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </section>
  );
}
