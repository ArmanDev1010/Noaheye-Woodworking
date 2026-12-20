"use client";

import { useEffect, useRef, useState } from "react";
import RoomModel from "@/components/Start/RoomModel";
import { FINISHES, STYLES, roomOf, titleOf } from "@/data/start";

// How long the camera stays on a part before going back out (HB Links'
// blueprint: 1800ms)
const HOLD = 1800;

// The build beside the questions: their room in 3D (Start/RoomModel; 12-16,
// the user: "instead of 2d its 3d"), turning slowly, and the picks as chips
// along its foot (tap one to go back to it, until the request is sent).
// 12-10, the user: no words over it.
//
// `camera` (the homepage's request, Home/Contact; 12-13, the user: "have
// animation like we have for HB Links"): each answer moves in on the part
// it just changed, the doors the style hung, the run of them the finish
// colored, holds there, then goes back out to the whole room; a new room
// shows whole, a chip tapped goes back to its part. Reduce Motion: it moves
// in less, and slower (model/stage).
//
// The ground (12-20, the user, with a picture of a room on a warm tan: "Behind
// the 3d model its like a gray/white background… I want a color instead… see
// what color fits best"): a warm sand, lighter at the middle, in every place
// it shows (the dialog, the homepage, the room and town pages). Lighter and
// less yellow than the oak floor and the slab edge, so the room stands off it
// in walnut, oak and white alike; deeper tans sank into the wood.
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
  // still holds anew)
  const [shot, setShot] = useState({ on: "full", tick: 0 });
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
    // the doors take a moment to go on before the camera comes back out
    const t = setTimeout(() => setShot((s) => ({ ...s, on: "full" })), HOLD + (shot.on === "door" ? 500 : 300));
    return () => clearTimeout(t);
  }, [shot]);

  return (
    <div className={`relative overflow-hidden bg-[#eadcc6] bg-[radial-gradient(85%_75%_at_50%_42%,#f3eadc_0%,#eadcc6_50%,#dfcbad_100%)] ${className}`}>
      <RoomModel
        room={room}
        style={style}
        finish={finish}
        shot={camera && shot.on !== "full" ? shot.on : null}
        pad={chips.length > 0 ? { t: compact ? 8 : 18, b: compact ? 34 : 52, l: 8, r: 8 } : { t: 8, b: 8, l: 8, r: 8 }}
        uid={flow.fieldId("build")}
        className="absolute inset-0 h-full w-full"
      />

      {chips.length > 0 && (
        <ul className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap gap-1.5 ${compact ? "p-2.5 700:p-3" : "p-4 700:p-6"}`}>
          {chips.map((chip) => (
            <li key={chip.step} className="pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  flow.jump(chip.step);
                  // back to an answer: the camera on what it shows
                  if (camera) setShot((s) => ({ on: ["full", "door", "wood"][chip.step], tick: s.tick + 1 }));
                }}
                disabled={flow.locked}
                className="fade-in rounded-full border border-bark/15 bg-paper/90 px-2.5 py-1 font-display text-[11.5px] font-semibold 700:px-3 700:py-1.5 700:text-[12px] text-ink shadow-[0_6px_16px_-10px_rgb(42_33_27/0.5)] backdrop-blur transition-colors enabled:hover:border-bark enabled:hover:bg-bark enabled:hover:text-cream"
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
