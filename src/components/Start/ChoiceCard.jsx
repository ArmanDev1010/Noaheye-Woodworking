"use client";

import { HiArrowUpRight } from "react-icons/hi2";

// A card of the Start dialog's choices (draw it or answer questions; a
// room, or one piece?), also the request's on the page (Home/Contact): a
// picture over a name, its line and the site's arrow in a circle, which
// fills bark and turns when pointed at or focused.
export const CARD =
  "group flex flex-col overflow-hidden rounded-[22px] border border-line bg-white text-left transition-[border-color,box-shadow] duration-300 hover:border-bark hover:shadow-[0_24px_50px_-30px_rgb(42_33_27/0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45";

export function Option({ title, line }) {
  return (
    <span className="pointer-events-none flex items-center gap-4 px-5 py-4 700:px-6 700:py-5">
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
