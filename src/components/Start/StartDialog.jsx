"use client";

import Link from "next/link";
import { useEffect } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import { PiArrowLeft } from "react-icons/pi";
import CustomForm from "@/components/Shop/CustomForm";
import { useCustom } from "@/components/Shop/useCustom";
import Dialog from "@/components/UI/Dialog";
import { PLAN_MS, PlannerPicture, QUESTIONS_MS, QuestionsPicture, useReplay } from "@/components/Start/ChoicePictures";
import { KIND_MS, PiecePicture, RoomPicture } from "@/components/Start/KindPictures";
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
// 12-23 (the user: "lets ask him if its like for a room or is it for a
// piece… what if the person just wants one piece"): "Answer a few
// questions" asks first, a room or one piece (Kind); a room goes on to the
// room questions, one piece to the shop's piece form (Shop/CustomForm,
// its flow held here), which the shop's own ways to a piece of their own
// open straight (StartContext's openCustom: `path` "piece").
export default function StartDialog() {
  const { start, closeStart } = useStartDialog();
  const flow = useStart({ idPrefix: "sd" });
  const piece = useCustom({ idPrefix: "cp" });
  const { done, reset, presetRoom, begin, path } = flow;

  useEffect(() => {
    if (!start) return;
    // from the shop: the piece form, on their piece if one came
    if (start.path === "piece") {
      if (piece.done) piece.reset();
      if (start.piece?.piece || start.piece?.name) piece.preset(start.piece);
      flow.toPiece(null);
      return;
    }
    // the piece form, sent, or left half way after the shop opened it:
    // opened any other way, the choice
    if (path === "piece" && (piece.done || flow.via !== "kind")) {
      if (piece.done) piece.reset();
      flow.toChoice();
    }
    if (done) reset();
    if (start.room) presetRoom(start.room);
    if (start.path === "questions" && (done || path === null)) begin();
    // only when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  return (
    <Dialog open={start !== null} onClose={closeStart} labelId="start-title" size="xl">
      {flow.path === null ? (
        <Choice flow={flow} onAnswer={start?.room ? () => begin() : () => flow.ask()} onDraw={closeStart} />
      ) : flow.path === "kind" ? (
        <Kind flow={flow} onRoom={() => begin("kind")} onPiece={() => flow.toPiece("kind")} />
      ) : flow.path === "piece" ? (
        <CustomForm flow={piece} titleId="start-title" onDone={closeStart} onBack={flow.via === "kind" ? () => flow.ask(-1) : null} />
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
              className="h-[190px] border-b border-line 550:h-[240px] max-1080:short:h-[150px] 1080:h-full 1080:border-b-0 1080:border-r"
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
// 12-16 (the questions now build their room in 3D): no two 3D kitchens
// here, each picture plays what that way is like (Start/ChoicePictures).
const CARD =
  "group flex flex-col overflow-hidden rounded-[22px] border border-line bg-white text-left transition-[border-color,box-shadow] duration-300 hover:border-bark hover:shadow-[0_24px_50px_-30px_rgb(42_33_27/0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45";
const PICTURE =
  "relative block h-[150px] overflow-hidden 550:h-[200px] 900:h-[240px] max-1080:short:h-[130px] 1080:h-[320px] 1080:short:h-[250px]";

function Option({ title, line }) {
  return (
    <span className="flex items-center gap-4 px-5 py-4 700:px-6 700:py-5">
      <span className="min-w-0 flex-1">
        <span className="block text-balance font-title text-[21px] font-[550] leading-[1.15] text-ink 1080:text-[23px]">{title}</span>
        <span className="mt-1 block text-pretty text-[15px] text-muted">{line}</span>
      </span>
      <span
        aria-hidden="true"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-stone text-ink transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:bg-bark group-hover:text-cream group-focus-visible:rotate-45 group-focus-visible:bg-bark group-focus-visible:text-cream"
      >
        <HiArrowUpRight className="h-[18px] w-[18px]" />
      </span>
    </span>
  );
}

function Choice({ flow, onAnswer, onDraw }) {
  const room = roomOf(flow.answers.room);
  const planner = room ? `/design?room=${room.planner}` : "/design";
  const [qKey, replayQ] = useReplay(QUESTIONS_MS);
  const [pKey, replayP] = useReplay(PLAN_MS);
  return (
    <div className="step-in px-5 pb-6 pt-7 550:px-9 550:pb-8 550:pt-10" data-dir={flow.dir}>
      <h2 id="start-title" className="pointer-events-none text-balance pr-12 font-title text-[29px] font-[500] leading-[1.12] tracking-[-0.01em] text-ink 700:text-[37px]">
        How would you like to start?
      </h2>

      <div className="mt-6 grid gap-3 700:mt-7 900:grid-cols-2 900:gap-4">
        <button type="button" onClick={onAnswer} onPointerEnter={replayQ} className={CARD}>
          <span className={`${PICTURE} bg-[#f3ede4]`}>
            <span className="pointer-events-none absolute inset-3 block 700:inset-4">
              <QuestionsPicture key={qKey} className="h-full w-full" />
            </span>
          </span>
          <Option title="Answer a few questions" line="About a minute. Then we call you." />
        </button>

        <Link href={planner} onClick={onDraw} onPointerEnter={replayP} className={CARD}>
          <span className={`${PICTURE} plan-paper`}>
            <span className="pointer-events-none absolute inset-3 block 550:top-10 700:inset-4 700:top-11">
              <PlannerPicture key={pKey} className="h-full w-full" />
            </span>
            {/* the planner's own switch, so it reads as the planner (from
                550px: on a phone it would sit on the room's corner) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-3 hidden items-center gap-0.5 rounded-full border border-line bg-white p-[3px] font-display text-[10.5px] font-semibold shadow-[0_6px_14px_-10px_rgb(42_33_27/0.5)] 550:flex 700:left-4 700:top-4 700:text-[11.5px]"
            >
              <span className="rounded-full bg-bark px-2.5 py-1 text-cream">Plan</span>
              <span className="px-2 py-1 text-muted">Walls</span>
              <span className="px-2 py-1 text-muted">3D</span>
            </span>
          </span>
          <Option title="Draw your room in 3D" line="See an estimate as you design." />
        </Link>
      </div>

      <TalkLine className="mt-5 700:mt-6" />
    </div>
  );
}

// ── A room, or one piece? (12-23): after "Answer a few questions" (unless a
// room is already picked). Two cards as the choice's, each picture what its
// form builds: a kitchen's wall of cabinets on the room questions' sand,
// a nightstand on the piece form's bark (Start/KindPictures). Back to the
// choice; the call line.
function Kind({ flow, onRoom, onPiece }) {
  const [rKey, replayR] = useReplay(KIND_MS);
  const [pKey, replayP] = useReplay(KIND_MS);
  return (
    <div className="step-in px-5 pb-6 pt-7 550:px-9 550:pb-8 550:pt-10" data-dir={flow.dir}>
      <h2 id="start-title" className="pointer-events-none text-balance pr-12 font-title text-[29px] font-[500] leading-[1.12] tracking-[-0.01em] text-ink 700:text-[37px]">
        Is it for a room, or one piece?
      </h2>

      <div className="mt-6 grid gap-3 700:mt-7 900:grid-cols-2 900:gap-4">
        <button type="button" onClick={onRoom} onPointerEnter={replayR} className={CARD}>
          <span className={`${PICTURE} bg-[#eadcc6] bg-[radial-gradient(85%_75%_at_50%_42%,#f3eadc_0%,#eadcc6_50%,#dfcbad_100%)]`}>
            <RoomPicture key={rKey} className="pointer-events-none absolute inset-x-3 bottom-0 top-3 700:inset-x-6 700:top-5" />
          </span>
          <Option title="Cabinets for a room" line="A kitchen, closet, vanity, laundry room or built-ins." />
        </button>

        <button type="button" onClick={onPiece} onPointerEnter={replayP} className={CARD}>
          <span className={`${PICTURE} bg-bark`}>
            <PiecePicture key={pKey} className="pointer-events-none absolute inset-x-3 bottom-0 top-3 700:inset-x-6 700:top-5" />
          </span>
          <Option title="One piece of furniture" line="A nightstand, desk, bench or anything else." />
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 700:mt-6">
        <button type="button" onClick={flow.toChoice} className="btn btn-line btn-sm px-4" aria-label="Back to the choice: draw it or answer questions">
          <PiArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
        <TalkLine />
      </div>
    </div>
  );
}
