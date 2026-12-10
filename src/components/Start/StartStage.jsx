"use client";

import BuildStage from "@/components/Start/BuildStage";
import { FINISHES, STYLES, roomOf, titleOf } from "@/data/start";

// The build beside the questions: the drawing on drafting paper and the
// picks as chips along its foot (tap one to go back to it, until the
// request is sent). 12-10, the user: no words over it ("Your kitchen, as
// you answer" and the status line under it were taken out).
export default function StartStage({ flow, compact = false, className = "" }) {
  const { room, style, finish } = flow.answers;
  const r = roomOf(room);
  const styleTitle = titleOf(STYLES, style);
  const finishTitle = titleOf(FINISHES, finish);

  const chips = [
    r && { step: 0, text: r.title },
    style && { step: 1, text: style === "unsure" ? "Style to choose" : styleTitle },
    finish && { step: 2, text: finish === "unsure" ? "Finish to choose" : finishTitle },
  ].filter(Boolean);

  return (
    <div
      className={`relative overflow-hidden bg-[#f6f1e9] bg-[linear-gradient(rgb(75_60_48/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(75_60_48/0.06)_1px,transparent_1px)] bg-[size:24px_24px] ${className}`}
    >
      <div className={`pointer-events-none absolute inset-x-3 ${compact ? "bottom-11 top-3 1080:bottom-14 1080:top-8" : "bottom-14 top-6 700:bottom-16 700:top-8"}`}>
        <BuildStage room={room} style={style} finish={finish} uid={flow.fieldId("build")} className="h-full w-full" />
      </div>

      {chips.length > 0 && (
        <ul className={`absolute inset-x-0 bottom-0 z-10 flex flex-wrap gap-1.5 ${compact ? "p-3" : "p-4 700:p-6"}`}>
          {chips.map((chip) => (
            <li key={chip.step}>
              <button
                type="button"
                onClick={() => flow.jump(chip.step)}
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
