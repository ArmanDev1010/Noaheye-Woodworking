"use client";

import { useState } from "react";
import { HiHeart, HiOutlineHeart } from "react-icons/hi2";
import ShopButton from "@/components/Shop/ShopButton";
import { save, savedOf, unsave, useSaved } from "@/lib/saved";

// The wish list (lib/saved; "Saved for later" until 12-23, when the user
// asked for "Add to Wish List" on a piece's page): a piece kept as it's
// picked (`query`: its page's address).
//
// SaveHeart: on a card, a white circle over the photo. Saved, the heart
// fills in the planner's terracotta (the red people know a saved heart by,
// in the site's own). Pointed at, it turns that red and grows a little
// (12-23, the user: "on the hover the heart becomes red, because there is
// no hover animation currently").
export default function SaveHeart({ item, query, className = "" }) {
  const list = useSaved();
  const on = Boolean(savedOf(list, item.id));
  const toggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (on) unsave(item.id);
    else save(item.id, query);
  };
  const Icon = on ? HiHeart : HiOutlineHeart;
  const name = item.name.toLowerCase();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? `In your wish list: take the ${name} off it` : `Add the ${name} to your wish list`}
      title={on ? "In your wish list" : "Add to wish list"}
      className={`group grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/90 shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] backdrop-blur-sm transition-colors duration-300 hover:bg-white hover:text-[#b5492c] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 ${on ? "text-[#b5492c]" : "text-ink"} ${className}`}
    >
      <Icon
        key={on ? "on" : "off"}
        className={`h-[20px] w-[20px] transition-[scale] duration-300 ease-[var(--ease-out-soft)] group-hover:scale-[1.15] ${on ? "saved-pop" : ""}`}
        aria-hidden="true"
      />
    </button>
  );
}

// WishButton: on a piece's page, under "Add to bag" (Mr Porter's "Add to
// Wish List"), outlined and square, a heart at the left of its words (the
// user, 12-23: "a heart on the left side of the "Add to wish list", like it
// is in the "mrporter.com""), filled in the terracotta once it's in the
// wish list. In the wish list it says so and a press takes it off.
export function WishButton({ item, query, className = "" }) {
  const list = useSaved();
  const on = Boolean(savedOf(list, item.id));
  const [pressed, setPressed] = useState(false); // its words come up only once pressed
  const Icon = on ? HiHeart : HiOutlineHeart;
  return (
    <ShopButton
      look="line"
      full
      aria-pressed={on}
      title={on ? `Take the ${item.name.toLowerCase()} off your wish list` : undefined}
      onClick={() => {
        setPressed(true);
        if (on) unsave(item.id);
        else save(item.id, query);
      }}
      className={className}
    >
      <span key={on ? "on" : "off"} className={`inline-flex items-center gap-2.5 ${pressed ? "buy-flash" : ""}`}>
        <Icon className={`-my-1 h-[18px] w-[18px] shrink-0 ${on ? `text-[#b5492c] ${pressed ? "saved-pop" : ""}` : ""}`} aria-hidden="true" />
        {on ? "Added to wish list" : "Add to wish list"}
      </span>
    </ShopButton>
  );
}
