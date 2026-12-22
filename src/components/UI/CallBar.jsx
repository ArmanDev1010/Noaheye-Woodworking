"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { HiOutlinePhone } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";
import { useSaved } from "@/lib/saved";
import { SHOP_PATH } from "@/lib/shop/path";

// The way to start, kept on a phone's screen once the hero's buttons have
// gone (the user's review of the shop, point 8: "when we scroll past the
// Hero they would appear so if a customer wants to make a consulatation its
// always on their screen… expect the shop page"). The navbar's capsule at
// the window's foot: the hero's own button, word for word (its row carries
// data-hero-cta, data-cta-label and data-cta-room: "Plan my kitchen" opens
// the choice with the kitchen picked), and the phone. It comes up once that
// row has passed under the navbar (a page with no buttons in its hero, once
// the hero has); it steps aside where the page asks you already: over the
// request (Home/Contact) and the planner, whose own button floats there
// (data-callbar-hide). Only where the navbar has no "Get my free quote" of
// its own (under 700px, 800 while its heart shows), and never in the shop,
// whose pieces have their order bar in the same place.

const TOP = 76; // the navbar's foot, about
const QUOTE = "Get my free quote";
// how much of the request or the planner shows before it steps aside
const EDGE = 120;

export default function CallBar() {
  const pathname = usePathname();
  const saved = useSaved();
  const { openStart } = useStartDialog();
  const off = !pathname || pathname.startsWith(SHOP_PATH);
  const under = saved.length > 0 ? 800 : 700;
  const [narrow, setNarrow] = useState(false);
  const [bar, setBar] = useState({ on: false, label: QUOTE, room: null });

  useEffect(() => {
    const mq = window.matchMedia(`(width < ${under}px)`);
    const set = () => setNarrow(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [under]);

  useEffect(() => {
    if (off || !narrow) {
      setBar((b) => (b.on ? { ...b, on: false } : b));
      return;
    }
    let raf = 0;
    const check = () => {
      raf = 0;
      const cta = document.querySelector("main [data-hero-cta]");
      const hero = cta ?? document.querySelector("main > :not(script):not(style)");
      const past = hero ? hero.getBoundingClientRect().bottom < TOP : window.scrollY > window.innerHeight;
      const vh = window.innerHeight;
      const asked = [...document.querySelectorAll("main [data-callbar-hide]")].some((e) => {
        const r = e.getBoundingClientRect();
        return r.top < vh - EDGE && r.bottom > TOP + EDGE;
      });
      const on = past && !asked;
      const label = cta?.dataset.ctaLabel || QUOTE;
      const room = cta?.dataset.ctaRoom || null;
      setBar((b) => (b.on === on && b.label === label && b.room === room ? b : { on, label, room }));
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    // the new page is in once the wall between pages opens; and late layout
    const late = setTimeout(ask, 500);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("noaheye:wall-open", ask);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(late);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      window.removeEventListener("noaheye:wall-open", ask);
    };
  }, [off, narrow, pathname]);

  if (off) return null;
  const on = narrow && bar.on;
  return (
    <div
      inert={!on}
      className={`${narrow ? "foot-bar" : "hidden"} pointer-events-none fixed inset-x-0 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 px-2.5 transition-[translate,opacity] duration-500 ease-[var(--ease-out-soft)] 550:bottom-[calc(14px+env(safe-area-inset-bottom))] 550:px-4 ${
        on ? "translate-y-0 opacity-100" : "translate-y-[calc(100%+28px)] opacity-0"
      }`}
    >
      <div
        className={`${on ? "pointer-events-auto" : ""} mx-auto flex max-w-[560px] items-center gap-2 rounded-full bg-bark/95 p-1.5 shadow-[0_18px_44px_-16px_rgb(16_12_9/0.6)] backdrop-blur-md`}
      >
        {phoneHref() && (
          <a
            href={phoneHref()}
            aria-label={`Call ${phoneDisplay()}`}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-cream/30 text-cream transition-colors hover:border-cream hover:bg-cream/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45"
          >
            <HiOutlinePhone className="h-[19px] w-[19px]" aria-hidden="true" />
          </a>
        )}
        <PillButton look="oak" size="sm" center shine className="min-w-0 flex-1" onClick={() => openStart(bar.room ? { room: bar.room } : {})} aria-haspopup="dialog">
          {bar.label}
        </PillButton>
      </div>
    </div>
  );
}
