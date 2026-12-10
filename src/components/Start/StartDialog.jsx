"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import Dialog from "@/components/UI/Dialog";
import BuildStage from "@/components/Start/BuildStage";
import StartStage from "@/components/Start/StartStage";
import StartSteps from "@/components/Start/StartSteps";
import TalkLine from "@/components/Start/TalkLine";
import { useStart } from "@/components/Start/useStart";
import { useStartDialog } from "@/context/StartContext";
import { roomOf } from "@/data/start";

// "Start your project" (the navbar's "Get my free quote", the hero's
// "Plan my cabinets", the Services panel's rooms). Round 4, the user: first
// the choice, draw it or answer a few questions. Drawing opens Tigran's 3D planner (/design), whose "Send"
// asks for their details once they're done. The questions show the build
// beside them from 1080px (a short strip of it above them under that).
// Mounted once, in the layout; answers stay if it's closed half way, and
// after the thank-you it starts over next time.
export default function StartDialog() {
  const { start, closeStart } = useStartDialog();
  const flow = useStart({ idPrefix: "sd" });
  const { done, reset, presetRoom, begin, path } = flow;

  useEffect(() => {
    if (!start) return;
    if (done) reset();
    if (start.room) presetRoom(start.room);
    if (start.path === "questions" && (done || path === null)) begin();
    // only when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  return (
    <Dialog open={start !== null} onClose={closeStart} labelId="start-title" size="xl">
      {flow.path === null ? (
        <Choice flow={flow} onDraw={closeStart} />
      ) : (
        <>
          <h2 id="start-title" className="sr-only">
            Start your project
          </h2>
          {/* 12-10, the user: no scrolling to see the answers, and the drawing
              had too much room beside the questions: it takes 2/5 now, the
              steps 3/5, their buttons pinned at the foot (StartSteps). */}
          <div className="grid min-h-full 1080:h-[min(680px,calc(100*var(--svh)-48px))] 1080:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            {/* (the short-window strip only under 1080px: a custom variant
                sorts after the breakpoints and would beat 1080:h-full) */}
            <StartStage
              flow={flow}
              compact
              className="h-[160px] border-b border-line 550:h-[220px] max-1080:short:h-[130px] 1080:h-full 1080:border-b-0 1080:border-r"
            />
            <StartSteps flow={flow} />
          </div>
        </>
      )}
    </Dialog>
  );
}

// ── The choice (12-10, the user: the old one had "too much text" and was
// "confusing"): a title, two pictures of where each way leads, a name and
// one line each, the call line. The questions end in a call from us; the
// planner shows an estimate as they design (its live price, since 12-07).
// Both pictures sit on the render's own background (#e8e4de).
const CARD =
  "group flex flex-col overflow-hidden rounded-[22px] border border-line bg-white text-left transition-[border-color,box-shadow] duration-300 hover:border-bark hover:shadow-[0_24px_50px_-30px_rgb(42_33_27/0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45";
const PICTURE =
  "relative block h-[150px] overflow-hidden bg-[#e8e4de] 550:h-[200px] 900:h-[240px] max-1080:short:h-[130px] 1080:h-[320px] 1080:short:h-[250px]";

function Option({ title, line }) {
  return (
    <span className="flex items-center gap-4 px-5 py-4 700:px-6 700:py-5">
      <span className="min-w-0 flex-1">
        <span className="block text-balance font-display text-[19px] font-bold leading-tight text-ink 1080:text-[21px]">{title}</span>
        <span className="mt-1 block text-pretty text-[15px] text-muted">{line}</span>
      </span>
      <span
        aria-hidden="true"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-stone text-ink transition-[background-color,color,transform] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:bg-bark group-hover:text-cream group-focus-visible:rotate-45 group-focus-visible:bg-bark group-focus-visible:text-cream"
      >
        <HiArrowUpRight className="h-[18px] w-[18px]" />
      </span>
    </span>
  );
}

function Choice({ flow, onDraw }) {
  const room = roomOf(flow.answers.room);
  const planner = room ? `/design?room=${room.planner}` : "/design";
  return (
    <div className="step-in px-5 pb-6 pt-7 550:px-9 550:pb-8 550:pt-10" data-dir={flow.dir}>
      <h2 id="start-title" className="pointer-events-none text-balance pr-12 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.01em] text-ink 700:text-[34px]">
        How would you like to start?
      </h2>

      <div className="mt-6 grid gap-3 700:mt-7 900:grid-cols-2 900:gap-4">
        <button type="button" onClick={flow.begin} className={CARD}>
          <span className={PICTURE}>
            <span aria-hidden="true" className="absolute inset-x-5 inset-y-4 block 700:inset-x-8 700:inset-y-6">
              <BuildStage room={flow.answers.room ?? "kitchen"} style="shaker" finish="oak" uid="choice" className="h-full w-full" />
            </span>
          </span>
          <Option title="Answer a few questions" line="About a minute. Then we call you." />
        </button>

        <Link href={planner} onClick={onDraw} className={CARD}>
          <span className={PICTURE}>
            <Image
              src="/images/designer/3d-room.png"
              alt=""
              fill
              sizes="(min-width: 900px) 540px, 100vw"
              className="object-contain [transform:scale(1.08)]"
            />
          </span>
          <Option title="Draw your room in 3D" line="See an estimate as you design." />
        </Link>
      </div>

      <TalkLine className="mt-5 700:mt-6" />
    </div>
  );
}
