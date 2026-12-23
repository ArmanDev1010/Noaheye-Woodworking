"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { HiArrowDown } from "react-icons/hi2";
import { PiPencilSimpleLine } from "react-icons/pi";
import PhotoLines from "@/components/UI/PhotoLines";
import PillButton from "@/components/UI/PillButton";
import { useStartDialog } from "@/context/StartContext";
import { SHOP_HERO } from "@/data/shop";

// The shop's hero (12-22, Tigran's point 6; laid out again 12-23, the user's
// reviews of the shop as a store). His long black cabinet in Reseda is the
// whole hero, light, the words centred on the white wall over it, in ink.
// The two pictures beside it are gone (the user, 12-23: "Remove those
// images from the right side, I regret doing those"). The play is the room
// pages' turned to paper: the cabinet's doors and edges draw themselves in
// dark lines on white, the photo comes through under them, then the words.
//
// The cabinet shows as much as the words let it (the user: "raise the main
// image drawer so we could see more of it, currently we can barely see
// it"): its wall was cleaned (SHOP_HERO: the thermostat, the switch and the
// room's corner taken off), so the photo needs only to cover the hero
// between the cabinet's two ends (`left`..`right`), not the narrower clean
// wall it had to keep to before. `fit` lays it out in its own pixels: as
// small as covers the hero, the cabinet's top just under the words, its
// middle in the middle where it's wider than the hero; enlarged only where
// the hero is taller than the photo would reach (a tablet, a phone). The
// hero is the window's height, or more where the window is short, so at
// least SHOW of the cabinet is in it.
//
// "Shop now" goes down to every piece (#pieces). "Design your custom piece"
// (12-23, the user: "get rid of the own part") does nothing yet: the way to a piece of their own comes once the
// design is done (the user: "just make it do nothing well get to it
// later"). The site's pills, not the shop's square buttons (the user: "I
// did not say for the whole site"), a pencil in its circle.

const PLAY_MS = 3500;
const WORDS_MS = 2300;
const GAP = 32; // between the words and the cabinet's top
const SHOW = 0.55; // the least of the cabinet's height in the hero
const FOOT = 743; // the cabinet from its top to the photo's foot, in the photo's pixels

export default function ShopHero({ pieces = "" }) {
  const { openCustom } = useStartDialog();
  const root = useRef(null);
  const main = useRef(null);
  const stage = useRef(null);
  const frame = useRef(null);
  const words = useRef(null);

  // the play: wait → go → done, as the room pages' (ServiceHero)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const timers = [];
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      el.dataset.draw = "go";
      timers.push(setTimeout(() => (el.dataset.words = ""), WORDS_MS));
      timers.push(setTimeout(() => (el.dataset.draw = "done"), PLAY_MS));
    };
    const walled = () => document.documentElement.hasAttribute("data-wall");
    if (walled()) window.addEventListener("noaheye:wall-open", go, { once: true });
    else go();
    timers.push(setTimeout(() => !walled() && go(), 400));
    return () => {
      window.removeEventListener("noaheye:wall-open", go);
      timers.forEach(clearTimeout);
    };
  }, []);

  // the photo laid out under the words (see above)
  useEffect(() => {
    const m = main.current;
    const f = frame.current;
    const w = words.current;
    if (!m || !f || !w) return;
    const { w: PW, h: PH, top: CT, left: L, right: R, focus: F } = SHOP_HERO;
    const fit = () => {
      const W = m.clientWidth;
      if (!W) return;
      const need = w.getBoundingClientRect().bottom - m.getBoundingClientRect().top + GAP;
      // as small as covers the width between the cabinet's ends and reaches
      // up past the words; the hero tall enough for SHOW of the cabinet then
      const s0 = Math.max(W / (R - L), need / CT);
      m.style.setProperty("--need", `${Math.ceil(need + SHOW * FOOT * s0)}px`);
      const H = m.clientHeight;
      // and down to the hero's foot
      const s = Math.max(s0, (H - need) / FOOT);
      const y = need - CT * s;
      const x = Math.min(Math.max(F - W / (2 * s), L), R - W / s);
      f.style.left = `${(-x * s).toFixed(1)}px`;
      f.style.top = `${y.toFixed(1)}px`;
      f.style.width = `${(PW * s).toFixed(1)}px`;
      f.style.height = `${(PH * s).toFixed(1)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(m);
    ro.observe(w);
    return () => ro.disconnect();
  }, []);

  // the photo drifts a little as the page scrolls past it
  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.min(Math.max(window.scrollY, 0), el.offsetHeight);
      st.style.transform = `translate3d(0, ${(y * 0.12).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={root}
      id="hero"
      data-draw="wait"
      data-lines=""
      className="sv-hero shop-hero relative isolate bg-white text-ink"
      aria-labelledby="page-title"
    >
      <div ref={main} className="relative isolate flex min-h-[max(var(--need,0px),560px,calc(100*var(--svh)))] flex-col overflow-hidden">
        <div ref={stage} className="pointer-events-none absolute inset-0 select-none will-change-transform">
          <div ref={frame} className="absolute left-0 top-0 h-full w-full">
            <Image src={SHOP_HERO.src} alt={SHOP_HERO.alt} fill priority quality={90} sizes="(min-width: 1080px) 120vw, 300vw" className="sv-photo object-cover" />
            <span aria-hidden="true" className="sv-veil absolute inset-0 block bg-white" />
            <PhotoLines photo={SHOP_HERO} lines={SHOP_HERO.lines} stroke={1.3} className="sv-lines" />
          </div>
        </div>
        <noscript
          dangerouslySetInnerHTML={{
            __html:
              "<style>.sv-hero .sv-photo{opacity:1!important;animation:none!important}.sv-hero .sv-lines,.sv-hero .sv-veil{display:none}.sv-hero .hero-line,.sv-hero .hero-rise{animation-play-state:running!important}.sv-hero .hero-copy{pointer-events:auto!important}</style>",
          }}
        />

        {/* a little white over the wall's shade where the words are */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[72%] w-full bg-[radial-gradient(ellipse_62%_62%_at_50%_26%,rgb(255_255_255/0.72)_0%,rgb(255_255_255/0.38)_50%,rgb(255_255_255/0)_100%)]"
        />

        <div className="hero-copy relative z-10 px-7 pt-[104px] 550:px-10 700:pt-[124px] 1080:pt-[112px] 1440:pt-[116px]">
          <div ref={words} className="mx-auto flex max-w-[720px] flex-col items-center text-center 1080:max-w-[900px]">
            <nav aria-label="Breadcrumb" className="hero-rise" style={{ "--d": "60ms" }}>
              <ol className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-muted 700:text-[12.5px]">
                <li className="flex items-center gap-2.5">
                  <Link href="/" className="rounded-sm outline-none transition-colors hover:text-bark focus-visible:ring-2 focus-visible:ring-oak/60">
                    Home
                  </Link>
                </li>
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="pointer-events-none h-[6px] w-[6px] rotate-45 bg-oak" />
                  <span aria-current="page" className="pointer-events-none text-oak-deep">
                    Shop
                  </span>
                </li>
              </ol>
            </nav>
            <h1
              id="page-title"
              className="pointer-events-none mt-4 font-title text-[length:min(9.4vw,40px)] font-[450] leading-[1.08] tracking-[-0.015em] 700:mt-5 700:text-[52px] 1080:text-[54px] 1440:text-[64px]"
            >
              <span className="hero-mask">
                <span className="hero-line" style={{ "--d": "140ms" }}>
                  Custom furniture
                </span>
              </span>
              {" "}
              <span className="hero-mask">
                <span className="hero-line" style={{ "--d": "240ms" }}>
                  in <em className="font-[450] italic tracking-[-0.01em] text-oak-deep">Los Angeles</em>
                </span>
              </span>
            </h1>
            <p
              className="hero-rise pointer-events-none mt-4 max-w-[31em] text-balance text-[16px] leading-[1.6] text-ink/80 700:mt-5 700:text-[17.5px] 1080:max-w-[41em] 1440:text-[18.5px]"
              style={{ "--d": "420ms" }}
            >
              {pieces ? `${pieces}, made to order in our own shop.` : "Furniture made to order in our own shop."} Pick the size and the finish, and we bring it to your home.
            </p>
            <div className="hero-rise mt-6 flex w-full flex-col gap-3 min-[600px]:w-auto min-[600px]:flex-row min-[600px]:justify-center 700:mt-7" style={{ "--d": "540ms" }}>
              <PillButton look="bark" shine center="600" href="#pieces" icon={HiArrowDown}>
                Shop now
              </PillButton>
              <PillButton look="line" center="600" icon={PiPencilSimpleLine} onClick={() => openCustom()}>
                Design your custom piece
              </PillButton>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}

