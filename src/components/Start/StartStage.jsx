"use client";

import { useEffect, useRef, useState } from "react";
import BuildStage, { focusOf } from "@/components/Start/BuildStage";
import { FINISHES, STYLES, roomOf, titleOf } from "@/data/start";

// How the camera moves and how long it stays on a part before gliding back
// out (HB Links' blueprint: 900ms, 1800ms on a desktop)
const MOVE = "900ms cubic-bezier(0.22, 1, 0.36, 1)";
const HOLD = 1800;

// The build beside the questions: the drawing on drafting paper and the
// picks as chips along its foot (tap one to go back to it, until the
// request is sent). 12-10, the user: no words over it ("Your kitchen, as
// you answer" and the status line under it were taken out).
//
// `camera` (the homepage's request, Home/Contact; 12-13, the user: "have
// animation like we have for HB Links"): the drawing is filmed like HB Links'
// blueprint. Each answer moves in on the part it just changed, the doors the
// style hung, the run of them the finish colored, holds there, then glides
// back out to the whole room; a new room shows whole, a chip tapped goes
// back to its part. The grid paper stays
// put under it. With Reduce Motion it moves in less, and slower.
export default function StartStage({ flow, compact = false, camera = false, className = "" }) {
  const { room, style, finish } = flow.answers;
  const r = roomOf(room);
  const styleTitle = titleOf(STYLES, style);
  const finishTitle = titleOf(FINISHES, finish);

  const chips = [
    r && { step: 0, text: r.title },
    style && { step: 1, text: style === "unsure" ? "Style to choose" : styleTitle },
    finish && { step: 2, text: finish === "unsure" ? "Finish to choose" : finishTitle },
  ].filter(Boolean);

  // the camera: the latest move (`tick` counts each, so the same part twice
  // still holds anew), and the frame's size to aim in
  const frame = useRef(null);
  const [shot, setShot] = useState({ on: "full", tick: 0 });
  const [size, setSize] = useState(null);
  const [calm, setCalm] = useState(false);
  const last = useRef({ room, style, finish });

  useEffect(() => {
    if (!camera) return;
    const was = last.current;
    last.current = { room, style, finish };
    const next = room !== was.room ? "full" : style && style !== was.style ? "door" : finish && finish !== was.finish ? "wood" : null;
    if (next) setShot((s) => ({ on: next, tick: s.tick + 1 }));
  }, [camera, room, style, finish]);

  useEffect(() => {
    if (shot.on === "full") return;
    const t = setTimeout(() => setShot((s) => ({ ...s, on: "full" })), HOLD);
    return () => clearTimeout(t);
  }, [shot]);

  useEffect(() => {
    const el = frame.current;
    if (!camera || !el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setCalm(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", sync);
    };
  }, [camera]);

  // the drawing sits in its frame as an SVG does (meet, centered); the point
  // is put in the frame's middle, `k` times as large
  let transform = "translate(0px, 0px) scale(1)";
  const f = camera && size && shot.on !== "full" ? focusOf(room, shot.on) : null;
  if (f) {
    const k = calm ? 1 + (f.k - 1) * 0.4 : f.k;
    const dw = Math.min(size.w, size.h * f.aspect);
    const dh = dw / f.aspect;
    const x = (size.w - dw) / 2 + f.u * dw;
    const y = (size.h - dh) / 2 + f.v * dh;
    transform = `translate(${(size.w / 2 - k * x).toFixed(1)}px, ${(size.h / 2 - k * y).toFixed(1)}px) scale(${k})`;
  }

  return (
    <div
      className={`relative overflow-hidden bg-stone bg-[linear-gradient(rgb(75_60_48/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(75_60_48/0.06)_1px,transparent_1px)] bg-[size:24px_24px] ${className}`}
    >
      <div
        ref={frame}
        className={`pointer-events-none absolute inset-x-3 ${compact ? "bottom-11 top-3 1080:bottom-14 1080:top-8" : "bottom-14 top-6 700:bottom-16 700:top-8"}`}
        style={camera ? { transform, transformOrigin: "0 0", transition: `transform ${calm ? "1400ms ease-in-out" : MOVE}` } : undefined}
      >
        <BuildStage room={room} style={style} finish={finish} uid={flow.fieldId("build")} className="h-full w-full" />
      </div>

      {chips.length > 0 && (
        <ul className={`absolute inset-x-0 bottom-0 z-10 flex flex-wrap gap-1.5 ${compact ? "p-3" : "p-4 700:p-6"}`}>
          {chips.map((chip) => (
            <li key={chip.step}>
              <button
                type="button"
                onClick={() => {
                  flow.jump(chip.step);
                  // back to an answer: the camera on what it shows
                  if (camera) setShot((s) => ({ on: ["full", "door", "wood"][chip.step], tick: s.tick + 1 }));
                }}
                disabled={flow.locked}
                className="fade-in rounded-full border border-bark/15 bg-paper/90 px-3 py-1.5 font-display text-[12px] font-semibold text-ink shadow-[0_6px_16px_-10px_rgb(42_33_27/0.5)] backdrop-blur transition-colors enabled:hover:border-bark enabled:hover:bg-bark enabled:hover:text-cream"
              >
                {chip.text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
