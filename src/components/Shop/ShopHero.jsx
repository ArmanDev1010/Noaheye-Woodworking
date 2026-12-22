"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { HiArrowDown, HiOutlinePhone } from "react-icons/hi2";
import PhotoLines from "@/components/UI/PhotoLines";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { phoneDisplay, phoneHref } from "@/data/business";
import { SHOP_HERO } from "@/data/shop";

// The shop's hero (12-22, Tigran's point 6): his long black cabinet in
// Reseda, the whole hero, and unlike the room pages' dark heroes, light:
// the cabinet stands under a bare white wall, so the words are set on the
// wall above it, in ink, as a label would be. The play is the room pages'
// turned to paper: the cabinet's doors and edges draw themselves in dark
// lines on white, left to right, then the photo comes through under them
// and the black cabinet takes them in. Then the words.
//
// The words must stay on the wall: the photo is laid out as cover, its foot
// at the hero's foot; where the window is too wide or too short for the
// wall to hold them, the photo is enlarged from the top (--k) until the
// cabinet's top clears them (its foot then runs past the hero's). They're
// one column at the left at every width: the wall's right end has a
// thermostat and a light switch, which ran into the words set there.
//
// The words say what people search (the user's review, point 4): "Custom
// furniture in Los Angeles", as the room pages' "Custom kitchen cabinets in
// Los Angeles", and the pieces by name (`pieces`: the shop's, as a line).

const PLAY_MS = 3500;
const WORDS_MS = 2300;
const GAP = 28; // between the words and the cabinet's top

export default function ShopHero({ pieces = "" }) {
  const root = useRef(null);
  const stage = useRef(null);
  const zoom = useRef(null);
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

  // the cabinet kept under the words
  useEffect(() => {
    const el = root.current;
    const z = zoom.current;
    const w = words.current;
    if (!el || !z || !w) return;
    const fit = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (!W || !H) return;
      const s = Math.max(W / SHOP_HERO.w, H / SHOP_HERO.h);
      const top = H - SHOP_HERO.h * s + SHOP_HERO.top * s; // its foot at the hero's foot
      const need = w.getBoundingClientRect().bottom - el.getBoundingClientRect().top + GAP;
      const k = Math.min(1.7, Math.max(1, need / Math.max(1, top)));
      z.style.setProperty("--k", k.toFixed(4));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    ro.observe(w);
    return () => ro.disconnect();
  }, []);

  // the photo drifts a little as the page scrolls past it
  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.min(Math.max(window.scrollY, 0), el.offsetHeight);
      st.style.transform = `translate3d(0, ${(y * 0.12).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={root}
      id="hero"
      data-draw="wait"
      data-lines=""
      className="sv-hero shop-hero relative isolate flex min-h-[max(620px,calc(100*var(--svh)))] flex-col overflow-hidden bg-white text-ink 1080:min-h-[max(620px,calc(100*var(--svh)),calc(37vw+330px))]"
      aria-labelledby="page-title"
    >
      <div ref={stage} className="pointer-events-none absolute inset-0 select-none will-change-transform">
        {/* enlarged from a quarter in, so the thermostat and the switch at the
            wall's right end go out of the window first, and the curtain at
            its left */}
        <div ref={zoom} className="absolute inset-0 [transform-origin:25%_0] [transform:scale(var(--k,1))]">
          <Image
            src={SHOP_HERO.src}
            alt={SHOP_HERO.alt}
            fill
            priority
            quality={90}
            sizes="(min-width: 1080px) 160vw, max(100vw, 133vh)"
            className="sv-photo object-cover [object-position:62%_100%] 700:[object-position:50%_100%]"
          />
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

      {/* a little white over the curtain at the left and the wall's shade,
          where the words are */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_75%_70%_at_18%_22%,rgb(255_255_255/0.72)_0%,rgb(255_255_255/0.4)_45%,rgb(255_255_255/0)_100%)]"
      />

      <div className="hero-copy relative z-10 pt-[104px] 700:pt-[128px] 1080:pt-[124px]">
        <div className={EDGE}>
          <div className={WRAP}>
            <div ref={words} className="max-w-[660px] 1080:max-w-[700px] 1440:max-w-[780px]">
              <nav aria-label="Breadcrumb" className="hero-rise" style={{ "--d": "60ms" }}>
                <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-muted 700:text-[12.5px]">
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
                className="pointer-events-none mt-4 font-title text-[length:min(8.6vw,38px)] font-[450] leading-[1.08] tracking-[-0.015em] 700:mt-5 700:text-[50px] 1080:text-[54px] 1440:text-[64px]"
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
                className="hero-rise pointer-events-none mt-4 max-w-[34em] text-pretty text-[16px] leading-[1.6] text-ink/80 700:mt-6 700:text-[17.5px] 1080:max-w-[36em] 1440:text-[18.5px]"
                style={{ "--d": "420ms" }}
              >
                {pieces ? `${pieces}, made to order in our own shop.` : "Furniture made to order in our own shop."} Pick the size, the wood or paint and the doors, see the price, and we build it and bring it to you.
              </p>
              <div className="hero-rise mt-5 flex flex-wrap gap-3 max-550:flex-col 700:mt-7" style={{ "--d": "540ms" }}>
                <PillButton look="bark" shine center="phone" href="#pieces" icon={HiArrowDown}>
                  See the pieces
                </PillButton>
                {phoneHref() && (
                  <PillButton look="line" center="phone" href={phoneHref()} icon={HiOutlinePhone}>
                    Call <span className="tabular-nums">{phoneDisplay()}</span>
                  </PillButton>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
