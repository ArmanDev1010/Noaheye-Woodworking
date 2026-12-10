"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HiArrowUpRight, HiOutlinePhone } from "react-icons/hi2";
import BuildStage from "@/components/Start/BuildStage";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { roomOf } from "@/data/start";

// The foot of the Projects pages (12-10, the user: the bark box was "very
// basic and boring"; the whole width, no Instagram): the two ways to start,
// side by side from edge to edge, each a picture of where it leads and
// opening it straight away.
//   Answer a few questions: the Start dialog's drawing on its drafting
//     paper, building itself once it's in view (the boxes, the doors, the
//     finish), as a job like this one (its room, doors and wood) or a
//     Shaker oak kitchen on the list; opens the questions, the room picked
//   Draw your room in 3D: his planner's render; opens /design in that room
// The call is beside the title.

// a job's doors and finish as the drawing knows them
const DRAWN_STYLE = { slab: "slab", shaker: "shaker", gola: "gola" };
function drawnFinish(text) {
  if (!text) return "unsure";
  if (/walnut/i.test(text)) return "walnut";
  if (/oak/i.test(text)) return "oak";
  if (/white/i.test(text)) return "white";
  return "unsure";
}

// the captions line up with the words above (wrap.js: 28px from the edge
// on a phone, 56 from 1080, 72 from 1440)
const INSET = "px-7 550:px-8 700:px-10 1080:px-14 1440:px-[72px]";
const PANEL =
  "group relative flex min-w-0 flex-col text-left outline-none focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60";
const PICTURE = "relative block aspect-[4/3] overflow-hidden 900:aspect-auto 900:h-[clamp(340px,34vw,560px)]";

export default function ProjectsCta({ room = null, style = null, finish = null, title }) {
  const { openStart } = useStartDialog();
  const r = roomOf(room);
  const tel = phoneHref();
  const planner = r ? `/design?room=${r.planner}` : "/design";

  // the drawing builds once it's in view: the boxes, then the doors, then
  // the finish
  const stage = useRef(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setStep(1);
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (step < 1 || step >= 3) return;
    const t = setTimeout(() => setStep(step + 1), step === 1 ? 1100 : 900);
    return () => clearTimeout(t);
  }, [step]);

  const drawn = {
    room: step >= 1 ? (r?.slug ?? "kitchen") : null,
    style: step >= 2 ? (room ? (DRAWN_STYLE[style] ?? "slab") : "shaker") : null,
    finish: step >= 3 ? (room ? drawnFinish(finish) : "oak") : null,
  };

  return (
    <section className="bg-bark text-cream" aria-labelledby="cta-title">
      <div className={`${EDGE} pb-10 pt-14 700:pb-12 700:pt-20 1440:pb-14 1440:pt-24`}>
        <div className={`${WRAP} flex flex-col gap-7 1080:flex-row 1080:items-end 1080:justify-between 1080:gap-12`}>
          <div>
            <h2 id="cta-title" className="max-w-[16em] text-balance font-display text-[34px] font-light leading-[1.05] tracking-[-0.025em] 700:text-[48px] 1440:text-[60px]">
              {title}
            </h2>
            <p className="mt-4 max-w-[32em] text-pretty text-[16.5px] leading-relaxed text-cream/70 700:text-[17.5px]">
              Start one of two ways. Either way, we come and measure for free.
            </p>
          </div>
          {tel && (
            <PillButton look="ghost" href={tel} icon={HiOutlinePhone} className="self-start 1080:self-auto">
              Call {phoneDisplay()}
            </PillButton>
          )}
        </div>
      </div>

      <div className="grid gap-[2px] 900:grid-cols-2">
        <button type="button" onClick={() => openStart({ room: r?.slug ?? null, path: "questions" })} className={PANEL}>
          <span
            className={`${PICTURE} bg-[#f6f1e9] bg-[linear-gradient(rgb(75_60_48/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(75_60_48/0.06)_1px,transparent_1px)] bg-[size:24px_24px]`}
          >
            <span
              ref={stage}
              aria-hidden="true"
              className="absolute inset-x-[9%] inset-y-[11%] block transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] motion-safe:group-hover:scale-[1.035]"
            >
              <BuildStage room={drawn.room} style={drawn.style} finish={drawn.finish} uid="cta" className="h-full w-full" />
            </span>
          </span>
          <Caption title="Answer a few questions" line="About a minute. Then we call you." />
        </button>

        <Link href={planner} className={PANEL}>
          <span className={`${PICTURE} bg-[#e8e4de]`}>
            <Image
              src="/images/designer/3d-room.png"
              alt=""
              fill
              sizes="(min-width: 900px) 50vw, 100vw"
              className="scale-[1.06] object-contain transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] motion-safe:group-hover:scale-[1.1]"
            />
          </span>
          <Caption title="Draw your room in 3D" line="See an estimate as you design." />
        </Link>
      </div>
    </section>
  );
}

function Caption({ title, line }) {
  return (
    <span className={`flex items-center gap-5 py-6 700:py-8 ${INSET}`}>
      <span className="min-w-0 flex-1">
        <span className="block text-balance font-display text-[21px] font-semibold leading-tight text-cream 700:text-[24px] 1440:text-[26px]">{title}</span>
        <span className="mt-1.5 block text-pretty text-[15.5px] text-cream/65 700:text-[16.5px]">{line}</span>
      </span>
      <span
        aria-hidden="true"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream/10 text-cream transition-[background-color,color,transform] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:bg-oak group-hover:text-ink group-focus-visible:rotate-45 group-focus-visible:bg-oak group-focus-visible:text-ink 700:h-14 700:w-14"
      >
        <HiArrowUpRight className="h-5 w-5" />
      </span>
    </span>
  );
}
