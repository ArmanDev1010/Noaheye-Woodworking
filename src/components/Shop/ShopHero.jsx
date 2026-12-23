"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import PieceSketch from "@/components/Shop/PieceSketch";
import ShopButton from "@/components/Shop/ShopButton";
import { SampleTag } from "@/components/Shop/ShopCards";
import PhotoLines from "@/components/UI/PhotoLines";
import { SHOP_HERO } from "@/data/shop";
import { dollars, fromPrice, itemPath } from "@/lib/shop/fields";

// The shop's hero (12-22, Tigran's point 6; laid out again 12-23, the user's
// review of the shop as a store, point 1: the words centred, "simillar to
// the nixon watch website. Where alongside the main background on the right
// side there are 2 more images… clean looking images", "Shop Now" and
// "Make a custom piece"). His long black cabinet in Reseda is the main
// picture, light, the words centred on the white wall above it, in ink; beside
// it from 1080px (under it on a phone and a tablet, side by side) two studio
// pictures of the shop's pieces, each a way to its piece (`side`: their
// drawings till the pictures come). The play is the room pages' turned to
// paper: the cabinet's doors and edges draw themselves in dark lines on
// white, the photo comes through under them, the two pictures uncover from
// their foot one after the other, then the words.
//
// The words stay on the wall, clear of what's on it: the photo is laid out
// by `fit` (in its own pixels, SHOP_HERO): from LEFT, past the curtain at
// the wall's left, and never wider than the wall up to RIGHT, so the
// thermostat and the light switch at its right end stay out of the picture; its foot at the panel's foot, unless the cabinet's top would
// come up into the words, when it's enlarged from its top until it clears
// them (its foot then runs past the panel's). The panel is at least as tall
// as the words and ROOM of the cabinet under them.
//
// "Shop now" goes down to every piece (#pieces). "Design your own" does
// nothing yet: the way to a piece of their own comes once the design is done
// (the user: "just make it do nothing well get to it later").

const PLAY_MS = 3500;
const WORDS_MS = 2300;
const GAP = 28; // between the words and the cabinet's top
const ROOM = 120; // the least of the cabinet in view under the words
const LEFT = 120; // the curtain at the left, kept out
const RIGHT = 1490; // the wall shown at most this far (the thermostat starts at 1536)
const MOST = 2.4; // the most the photo is enlarged past covering its panel

export default function ShopHero({ pieces = "", side = [] }) {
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

  // the photo laid out round the words (see above)
  useEffect(() => {
    const m = main.current;
    const f = frame.current;
    const w = words.current;
    if (!m || !f || !w) return;
    const { w: PW, h: PH, top: CT } = SHOP_HERO;
    const fit = () => {
      const W = m.clientWidth;
      const H = m.clientHeight;
      if (!W || !H) return;
      const need = w.getBoundingClientRect().bottom - m.getBoundingClientRect().top + GAP;
      m.style.setProperty("--need", `${Math.ceil(need + ROOM)}px`);
      const cover = Math.max(W / PW, H / PH);
      let s = Math.max(cover, W / (RIGHT - LEFT), H / PH);
      let y = H - PH * s;
      if (y + CT * s < need) {
        y = need - CT * s;
        if (y > 0) {
          s = Math.min(cover * MOST, Math.max(s, need / CT));
          y = Math.min(0, need - CT * s);
        }
      }
      f.style.left = `${(-LEFT * s).toFixed(1)}px`;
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
      className="sv-hero shop-hero relative isolate bg-white text-ink 1080:grid 1080:min-h-[max(620px,calc(100*var(--svh)))] 1080:grid-cols-[minmax(0,1fr)_minmax(0,0.56fr)]"
      aria-labelledby="page-title"
    >
      <div ref={main} className="relative isolate flex min-h-[max(var(--need,0px),520px,calc(100*var(--svh)-50vw))] flex-col overflow-hidden 1080:min-h-[var(--need,0px)]">
        <div ref={stage} className="pointer-events-none absolute inset-0 select-none will-change-transform">
          <div ref={frame} className="absolute left-0 top-0 h-full w-full">
            <Image src={SHOP_HERO.src} alt={SHOP_HERO.alt} fill priority quality={90} sizes="(min-width: 1080px) 90vw, 300vw" className="sv-photo object-cover" />
            <span aria-hidden="true" className="sv-veil absolute inset-0 block bg-white" />
            <PhotoLines photo={SHOP_HERO} lines={SHOP_HERO.lines} stroke={1.3} className="sv-lines" />
          </div>
        </div>
        <noscript
          dangerouslySetInnerHTML={{
            __html:
              "<style>.sv-hero .sv-photo{opacity:1!important;animation:none!important}.sv-hero .sv-lines,.sv-hero .sv-veil{display:none}.sv-hero .hero-line,.sv-hero .hero-rise{animation-play-state:running!important}.sv-hero .hero-copy{pointer-events:auto!important}.shop-hero .shop-side,.shop-hero .shop-side-in{clip-path:none!important;animation:none!important}</style>",
          }}
        />

        {/* a little white over the wall's shade where the words are */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[72%] bg-[radial-gradient(ellipse_62%_62%_at_50%_26%,rgb(255_255_255/0.72)_0%,rgb(255_255_255/0.38)_50%,rgb(255_255_255/0)_100%)]"
        />

        <div className="hero-copy relative z-10 px-7 pt-[104px] 550:px-10 700:pt-[128px] 1080:pt-[120px] 1440:pt-[132px]">
          <div ref={words} className="mx-auto flex max-w-[720px] flex-col items-center text-center">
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
              className="hero-rise pointer-events-none mt-4 max-w-[31em] text-balance text-[16px] leading-[1.6] text-ink/80 700:mt-5 700:text-[17.5px] 1440:text-[18.5px]"
              style={{ "--d": "420ms" }}
            >
              {pieces ? `${pieces}, made to order in our own shop.` : "Furniture made to order in our own shop."} Pick the size and the finish, and we bring it to your home.
            </p>
            <div className="hero-rise mt-6 flex w-full flex-col gap-2.5 550:w-auto 550:flex-row 550:justify-center 550:gap-3 700:mt-7" style={{ "--d": "540ms" }}>
              <ShopButton href="#pieces" className="550:min-w-[196px]">
                Shop now
              </ShopButton>
              <ShopButton look="line" className="550:min-w-[196px]">
                Design your own
              </ShopButton>
            </div>
          </div>
        </div>
      </div>

      {side.length > 0 && (
        <ul aria-label="From the shop" className="grid grid-cols-2 gap-[2px] bg-white 1080:grid-cols-1 1080:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] 1080:border-l-2 1080:border-white">
          {side.map((cell, k) => (
            <Side key={cell.item.id} cell={cell} k={k} />
          ))}
        </ul>
      )}
    </section>
  );
}

// a studio picture of one of the shop's pieces (its drawing till it has
// one), and the way to it: its name and what it starts at
function Side({ cell, k }) {
  const { item, photo, color, alt } = cell;
  const href = item.colors.some((c) => c.id === color) && color !== item.color ? `${itemPath(item)}?color=${color}` : itemPath(item);
  const from = fromPrice(item);
  return (
    <li className="shop-side relative aspect-square overflow-hidden bg-studio 1080:aspect-auto" style={{ "--k": k }}>
      <Link href={href} data-name={item.name} className="group absolute inset-0 block outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60">
        <span className="shop-side-in absolute inset-0 block">
          <span className="absolute inset-0 block transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]">
            {photo ? (
              <Image src={photo.src} alt={alt} fill sizes="(min-width: 1080px) 36vw, 50vw" className="pointer-events-none object-cover" />
            ) : (
              <PieceSketch item={item} className="absolute inset-0" pad={`left-[17%] right-[17%] top-[13%] bottom-[31%] 1440:left-[22%] 1440:right-[22%] ${k === 0 ? "1080:top-[24%] 1080:bottom-[24%]" : "1080:top-[15%] 1080:bottom-[27%]"}`} />
            )}
          </span>
        </span>
        <span className="pointer-events-none absolute bottom-0 left-0 block p-3.5 550:p-5 1440:p-6">
          <span className="block font-title text-[17px] font-[450] leading-tight text-ink underline-offset-4 group-hover:underline 700:text-[20px] 1440:text-[22px]">{item.name}</span>
          {from != null && (
            <span className="mt-0.5 block font-display text-[12px] font-semibold tabular-nums text-ink 700:mt-1 700:text-[13px]">
              <span className="font-normal text-muted">From </span>
              {dollars(from)}
            </span>
          )}
        </span>
      </Link>
      {photo?.sample && <SampleTag at="right-2 top-2 700:right-3 700:top-3 1080:bottom-4 1080:right-4 1080:top-auto" />}
    </li>
  );
}
