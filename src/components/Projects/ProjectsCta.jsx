"use client";

import { useEffect, useRef, useState } from "react";
import { HiOutlinePhone } from "react-icons/hi2";
import RoomSketch from "@/components/Projects/RoomSketch";
import PillButton from "@/components/UI/PillButton";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { roomOf } from "@/data/start";

// The foot of the Projects pages (12-10; the user: like Vista's, "the call
// to action then the phone next to it"; then, round 4, lower, and the
// drawing as "the full picture… the background", fainter where the words
// are): edge to edge on bark, the question, a line, the button (the Start
// dialog's choice, the room picked) and the phone beside it. Behind all of
// it the room drawn in perspective (Projects/RoomSketch; round 5, the user:
// "bigger and cooler… interesting"): its lines running back to a vanishing
// point behind the words, the cabinets large on the right; a job's own room
// and doors, a Shaker kitchen on the list. It draws itself once the band is
// in view, softer behind the words (the left from 1080px, the top under it).

// a job's doors as the drawing knows them
const DRAWN = { slab: "slab", shaker: "shaker", gola: "gola" };
const SKETCHED = { kitchen: "kitchen", closet: "closet", vanity: "vanity" };

export default function ProjectsCta({ room = null, style = null, title }) {
  const { openStart } = useStartDialog();
  const r = roomOf(room);
  const tel = phoneHref();

  const root = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = root.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setOn(true);
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="relative isolate select-none overflow-hidden bg-bark text-cream" aria-labelledby="cta-title">
      <div aria-hidden="true" className="cta-sketch pointer-events-none absolute inset-0 -z-10">
        <RoomSketch room={SKETCHED[r?.slug] ?? "kitchen"} style={room ? (DRAWN[style] ?? "slab") : "shaker"} on={on} className="absolute inset-0 h-full w-full" />
      </div>

      <div className={`${EDGE} pb-[clamp(120px,34vw,170px)] pt-16 700:pb-32 700:pt-20 1080:py-[72px] 1440:py-20`}>
        <div className={WRAP}>
          <div className="pointer-events-none 1080:max-w-[44%]">
            <Eyebrow dark>Your project</Eyebrow>
            <h2 id="cta-title" className="mt-4 max-w-[14em] text-balance font-display text-[31px] font-normal leading-[1.05] tracking-[-0.025em] 700:text-[42px] 1440:text-[48px]">
              {title}
            </h2>
            <p className="mt-4 max-w-[28em] text-pretty text-[17px] leading-relaxed text-cream/80 700:text-[18px]">
              Tell us about it in a minute, or draw it in 3D. Either way, we come and measure for free.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <PillButton shine onClick={() => openStart({ room: r?.slug ?? null })}>
              Plan my {r && r.slug !== "other" ? r.noun : "cabinets"}
            </PillButton>
            {tel && (
              <a href={tel} className="group inline-flex items-center gap-3.5 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-oak/45">
                <span
                  aria-hidden="true"
                  className="grid h-14 w-14 place-items-center rounded-full border border-cream/30 bg-bark text-cream transition-colors duration-300 group-hover:border-cream group-hover:bg-cream group-hover:text-ink"
                >
                  <HiOutlinePhone className="h-[21px] w-[21px]" />
                </span>
                <span className="pointer-events-none">
                  <span className="block font-display text-[11.5px] font-semibold uppercase tracking-[0.18em] text-cream/60">Or call us</span>
                  <span className="mt-0.5 block font-display text-[19px] font-medium tabular-nums text-cream 700:text-[20px]">{phoneDisplay()}</span>
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
