"use client";

import { useEffect, useRef, useState } from "react";
import { HiOutlinePhone } from "react-icons/hi2";
import RoomSketch from "@/components/Projects/RoomSketch";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { roomOf } from "@/data/start";

// The foot of the Projects pages (12-10, third round; the user: like
// Vista's, "the call to action then the phone next to it", the two options
// gone, behind it "cabinet or kitchen… like drawn… some visual soft
// background"): edge to edge on bark, the question, a line, the button
// (the Start dialog's choice, the room picked) and the phone beside it; on
// the right, faint, the room drawn in lines (Projects/RoomSketch) as a job
// like this one (its room and doors) or a Shaker kitchen on the list,
// drawing itself once the section is in view. Under 1080px the drawing
// sits under the words.

// a job's doors as the drawing knows them
const DRAWN = { slab: "slab", shaker: "shaker", gola: "gola" };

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
    <section ref={root} className="relative isolate overflow-hidden bg-bark text-cream" aria-labelledby="cta-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[clamp(200px,52vw,330px)] opacity-[0.17] 1080:left-auto 1080:top-[14%] 1080:h-auto 1080:w-[47%] 1080:opacity-[0.22] 1280:w-[52%] 1440:w-[54%]"
      >
        <RoomSketch room={r?.slug ?? "kitchen"} style={room ? (DRAWN[style] ?? "slab") : "shaker"} on={on} className="absolute bottom-0 right-[-4%] h-full w-[104%] 1080:right-[-2%]" />
      </div>

      <div className={`${EDGE} pb-[clamp(220px,56vw,350px)] pt-20 700:pt-24 1080:py-32 1440:py-36`}>
        <div className={WRAP}>
          <div className="pointer-events-none 1080:max-w-[46%]">
            <h2 id="cta-title" className="max-w-[14em] text-balance font-display text-[36px] font-light leading-[1.04] tracking-[-0.025em] 700:text-[50px] 1440:text-[60px]">
              {title}
            </h2>
            <p className="mt-5 max-w-[28em] text-pretty text-[17px] leading-relaxed text-cream/75 700:text-[18px]">
              Tell us about it in a minute, or draw it in 3D. Either way, we come and measure for free.
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5 700:mt-10">
            <PillButton shine onClick={() => openStart({ room: r?.slug ?? null })}>
              Plan my {r && r.slug !== "other" ? r.noun : "cabinets"}
            </PillButton>
            {tel && (
              <a href={tel} className="group inline-flex items-center gap-3.5 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-oak/45">
                <span
                  aria-hidden="true"
                  className="grid h-14 w-14 place-items-center rounded-full border border-cream/30 text-cream transition-colors duration-300 group-hover:border-cream group-hover:bg-cream group-hover:text-ink"
                >
                  <HiOutlinePhone className="h-[21px] w-[21px]" />
                </span>
                <span className="pointer-events-none">
                  <span className="block font-display text-[11.5px] font-semibold uppercase tracking-[0.18em] text-cream/55">Or call us</span>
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
