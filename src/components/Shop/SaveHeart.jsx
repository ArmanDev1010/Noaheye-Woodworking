"use client";

import { HiHeart, HiOutlineHeart } from "react-icons/hi2";
import { save, savedOf, unsave, useSaved } from "@/lib/saved";

// The heart that saves a piece for later (lib/saved), as it's picked
// (`query`: its page's address). On a card, a white circle over the photo;
// on its page (`look="page"`), an outlined circle; in the order bar
// (`look="bar"`), the same at the bar's button's height.
// Saved, the heart fills in the planner's terracotta (the red people know
// a saved heart by, in the site's own).
export default function SaveHeart({ item, query, look = "card", className = "" }) {
  const list = useSaved();
  const on = Boolean(savedOf(list, item.id));
  const toggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (on) unsave(item.id);
    else save(item.id, query);
  };
  const Icon = on ? HiHeart : HiOutlineHeart;
  const looks = {
    card: `h-11 w-11 bg-white/90 shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] backdrop-blur-sm hover:bg-white ${on ? "text-[#b5492c]" : "text-ink"}`,
    page: `h-14 w-14 border bg-white ${on ? "border-[#b5492c]/45 text-[#b5492c]" : "border-bark/25 text-ink hover:border-bark"}`,
    bar: `h-12 w-12 border bg-white ${on ? "border-[#b5492c]/45 text-[#b5492c]" : "border-bark/20 text-ink hover:border-bark"}`,
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? `Saved: take the ${item.name.toLowerCase()} off your saved pieces` : `Save the ${item.name.toLowerCase()} for later`}
      title={on ? "Saved for later" : "Save for later"}
      className={`grid shrink-0 place-items-center rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 ${looks[look]} ${className}`}
    >
      <Icon key={on ? "on" : "off"} className={`h-[20px] w-[20px] ${on ? "saved-pop" : ""}`} aria-hidden="true" />
    </button>
  );
}
