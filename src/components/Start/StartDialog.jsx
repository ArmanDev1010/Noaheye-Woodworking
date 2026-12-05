"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { PiArrowRight, PiCube, PiListChecks } from "react-icons/pi";
import Dialog from "@/components/UI/Dialog";
import BuildStage from "@/components/Start/BuildStage";
import StartStage from "@/components/Start/StartStage";
import StartSteps from "@/components/Start/StartSteps";
import { useStart } from "@/components/Start/useStart";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { roomOf } from "@/data/start";

// "Start your project" (the navbar's "Book my free measure", the Services
// panel's rooms). Round 4, the user: first the choice, draw it or answer a
// few questions; the hero's "Plan my cabinets" opens straight on the
// questions. Drawing opens Tigran's 3D planner (/design), whose "Send"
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
          <div className="grid min-h-full 1080:h-[min(760px,calc(100*var(--svh)-48px))] 1080:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {/* (the short-window strip only under 1080px: a custom variant
                sorts after the breakpoints and would beat 1080:h-full) */}
            <StartStage
              flow={flow}
              compact
              className="h-[190px] border-b border-line 550:h-[240px] max-1080:short:h-[150px] 1080:h-full 1080:border-b-0 1080:border-r"
            />
            <div className="flex min-h-0 flex-col 1080:overflow-y-auto 1080:overscroll-contain">
              <div className="flex-1 p-5 pt-6 550:p-8 550:pt-[72px] 1080:pt-[76px]">
                <StartSteps flow={flow} />
              </div>
              <TalkLine />
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}

function TalkLine({ className = "border-t border-line px-5 py-3.5 550:px-8" }) {
  if (!phoneHref()) return null;
  return (
    <p className={`text-[14px] text-muted ${className}`}>
      Rather talk it through?{" "}
      <a href={phoneHref()} className="font-semibold text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-oak-deep">
        {phoneDisplay()}
      </a>
    </p>
  );
}

// ── The choice: two cards, each with a picture of where it leads ───────
const CARD =
  "group flex flex-col overflow-hidden rounded-[22px] border border-line bg-white text-left transition-[border-color,box-shadow] duration-300 hover:border-bark hover:shadow-[0_24px_50px_-30px_rgb(42_33_27/0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45";
const PICTURE = "relative block h-[150px] overflow-hidden border-b border-line 550:h-[210px] max-1080:short:h-[140px] 1080:h-[240px] 1080:short:h-[170px]";
const TAG = "flex items-center gap-2 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-oak-deep";
const GO = "mt-auto inline-flex items-center gap-2 pt-4 font-display text-[14px] font-semibold text-ink";

function Choice({ flow, onDraw }) {
  const room = roomOf(flow.answers.room);
  const planner = room ? `/design?room=${room.planner}` : "/design";
  return (
    <div className="step-in px-5 pb-6 pt-7 550:px-9 550:pb-8 550:pt-10" data-dir={flow.dir}>
      <p className="pointer-events-none pr-12 font-display text-[11.5px] font-semibold uppercase tracking-[0.22em] text-oak-deep">
        {room ? `Your ${room.noun}` : "Start your project"}
      </p>
      <h2 id="start-title" className="pointer-events-none mt-2 pr-12 font-display text-[28px] font-bold leading-[1.1] tracking-[-0.01em] text-ink 700:text-[34px]">
        How would you like to start?
      </h2>
      <p className="pointer-events-none mt-2 max-w-[36em] text-[15.5px] text-muted">
        Either way it&apos;s free, and we come measure before anything is built.
      </p>

      <div className="mt-7 grid gap-4 700:grid-cols-2">
        <button type="button" onClick={flow.begin} className={CARD}>
          <span className={`${PICTURE} bg-[#f6f1e9] bg-[linear-gradient(rgb(75_60_48/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(75_60_48/0.06)_1px,transparent_1px)] bg-[size:24px_24px]`}>
            <span aria-hidden="true" className="absolute inset-x-4 inset-y-3 block">
              <BuildStage room={flow.answers.room ?? "kitchen"} style="shaker" finish="oak" uid="choice" className="h-full w-full" />
            </span>
          </span>
          <span className="flex flex-1 flex-col p-5 700:p-6">
            <span className={TAG}>
              <PiListChecks className="h-4 w-4" aria-hidden="true" />
              About a minute
            </span>
            <span className="mt-2 block font-display text-[20px] font-bold leading-tight text-ink">Answer a few questions</span>
            <span className="mt-1.5 block text-[14.5px] leading-relaxed text-muted">
              Pick your project, doors and finish, and watch your cabinets take shape. Then we call you to talk it through.
            </span>
            <span className={GO}>
              Start the questions
              <PiArrowRight className="h-4 w-4 transition-transform group-hover:[transform:translateX(4px)]" aria-hidden="true" />
            </span>
          </span>
        </button>

        <Link href={planner} onClick={onDraw} className={CARD}>
          <span className={`${PICTURE} bg-[#e8e4de]`}>
            <Image
              src="/images/designer/3d-room.png"
              alt=""
              fill
              sizes="(min-width: 700px) 520px, 100vw"
              className="object-cover object-[50%_52%] transition-transform duration-700 ease-[var(--ease-out-soft)] [transform:scale(1.12)] group-hover:[transform:scale(1.17)]"
            />
          </span>
          <span className="flex flex-1 flex-col p-5 700:p-6">
            <span className={TAG}>
              <PiCube className="h-4 w-4" aria-hidden="true" />
              For your exact price
            </span>
            <span className="mt-2 block font-display text-[20px] font-bold leading-tight text-ink">Draw your room in 3D</span>
            <span className="mt-1.5 block text-[14.5px] leading-relaxed text-muted">
              Lay out your walls and cabinets in our free planner. When you&apos;re done, send it with your details and we price your
              design.
            </span>
            <span className={GO}>
              Open the 3D planner
              <PiArrowRight className="h-4 w-4 transition-transform group-hover:[transform:translateX(4px)]" aria-hidden="true" />
            </span>
          </span>
        </Link>
      </div>

      <TalkLine className="mt-6" />
    </div>
  );
}
