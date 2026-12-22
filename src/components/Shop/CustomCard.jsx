"use client";

import { HiArrowUpRight } from "react-icons/hi2";
import { useStartDialog } from "@/context/StartContext";

// The shop's last cell: what isn't in it (another size, another piece) is
// built to measure, through the questions ("Something else" picked).
export default function CustomCard() {
  const { openStart } = useStartDialog();
  return (
    <button
      type="button"
      onClick={() => openStart({ room: "other" })}
      aria-haspopup="dialog"
      className="group flex h-full min-h-[280px] w-full flex-col justify-between gap-8 rounded-[20px] bg-bark p-6 text-left text-cream outline-none transition-colors duration-300 hover:bg-bark-deep focus-visible:ring-4 focus-visible:ring-oak/45 focus-visible:ring-offset-4 focus-visible:ring-offset-paper 700:p-7 1440:p-9"
    >
      <span className="pointer-events-none font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-oak">Not here?</span>
      <span className="pointer-events-none">
        <span className="block font-title text-[28px] font-[450] leading-[1.1] tracking-[-0.01em] 1440:text-[32px]">Another size, or another piece</span>
        <span className="mt-3 block max-w-[24em] text-[15.5px] leading-snug text-cream/70">Everything here is built to order, so we can make it to your measure. Tell us what you need.</span>
      </span>
      <span className="pointer-events-none flex items-center justify-between">
        <span className="font-display text-[13px] font-semibold uppercase tracking-[0.1em]">Ask for one</span>
        <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-full bg-oak text-ink transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45">
          <HiArrowUpRight className="h-[18px] w-[18px]" />
        </span>
      </span>
    </button>
  );
}
