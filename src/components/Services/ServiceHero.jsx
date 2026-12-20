"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { HiArrowUpRight, HiOutlinePhone } from "react-icons/hi2";
import PhotoLines from "@/components/UI/PhotoLines";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { phoneDisplay, phoneHref } from "@/data/business";

// A room's page and a town's page open on one of his photos, the whole
// hero (12-20, the user: "Please have a Hero with a image background").
// On a room's page it plays the homepage cards' idea at full size: the
// photo's own cabinets draw themselves in fine oak lines on the dark, left
// to right like a plotter's pen (traced on his photo, data/homeRooms.js),
// then the photo comes through under them, the lines turn white over it a
// moment and go, so the drawing lands on the cabinets it drew. A town's
// page has no lines (its photo isn't traced): the photo comes up out of
// the dark. Then the words, as every hero: held until the play nears its
// end (data-words, globals.css), the crumbs, the title, the line, the
// buttons and the facts rising in turn. Under the photo, where the job
// really is, to its page. The play waits for the page transition's wall
// to open, and plays in full with Reduce Motion on (the user's phone has
// it on: the homepage's cards do the same). Without script: all of it at
// once (the <noscript> below).

const PLAY_MS = 3500; // the lines' play (globals.css, .sv-hero)
const WORDS = { lines: 2300, photo: 650 }; // when the words come

export default function ServiceHero({ room = null, crumbs, title, place, the = false, lede, cta, photo, lines = null, caption = null, facts = [], sizes = "100vw" }) {
  const { openStart } = useStartDialog();
  const root = useRef(null);
  const stage = useRef(null);

  // the play: wait → go → done (data-draw), the words at their time
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const timers = [];
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      el.dataset.draw = "go";
      timers.push(setTimeout(() => (el.dataset.words = ""), lines ? WORDS.lines : WORDS.photo));
      timers.push(setTimeout(() => (el.dataset.draw = "done"), lines ? PLAY_MS : 1800));
    };
    // under the page transition's wall: once it opens
    const walled = () => document.documentElement.hasAttribute("data-wall");
    if (walled()) window.addEventListener("noaheye:wall-open", go, { once: true });
    else go();
    // a wall that never says so (a back/forward visit): go anyway
    timers.push(setTimeout(() => !walled() && go(), 400));
    return () => {
      window.removeEventListener("noaheye:wall-open", go);
      timers.forEach(clearTimeout);
    };
  }, [lines]);

  // the photo drifts a little as the page scrolls past it
  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.min(Math.max(window.scrollY, 0), el.offsetHeight);
      st.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)`;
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
      data-lines={lines ? "" : undefined}
      className="sv-hero relative isolate flex min-h-[max(600px,calc(100*var(--svh)))] flex-col overflow-hidden bg-[#100c09] text-cream"
      aria-labelledby="page-title"
    >
      <div ref={stage} className="pointer-events-none absolute inset-0 select-none will-change-transform">
        <div className="absolute inset-0">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            quality={90}
            sizes={sizes}
            className="sv-photo object-cover [object-position:var(--fp)] 700:[object-position:var(--f)]"
            style={{ "--f": photo.focus ?? "50% 50%", "--fp": photo.phone ?? photo.focus ?? "50% 50%" }}
          />
          {lines && (
            <>
              <span aria-hidden="true" className="sv-veil absolute inset-0 block bg-[#100c09]" />
              <PhotoLines photo={photo} lines={lines} stroke={1.35} className="sv-lines" />
            </>
          )}
        </div>
      </div>
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>.sv-hero .sv-photo{opacity:1!important;animation:none!important}.sv-hero .sv-lines,.sv-hero .sv-veil{display:none}.sv-hero .hero-line,.sv-hero .hero-rise{animation-play-state:running!important}.sv-hero .hero-copy{pointer-events:auto!important}</style>",
        }}
      />

      {/* the dark the words stand on (the Projects page's): up from the
          foot, in from the left, and round the words themselves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_62%_at_16%_74%,rgb(16_12_9/0.72)_0%,rgb(16_12_9/0.5)_45%,rgb(16_12_9/0)_100%),linear-gradient(to_top,rgb(16_12_9/0.97)_0%,rgb(16_12_9/0.88)_24%,rgb(16_12_9/0.55)_44%,rgb(16_12_9/0.12)_68%,rgb(16_12_9/0.45)_100%),linear-gradient(to_right,rgb(16_12_9/0.62)_0%,rgb(16_12_9/0.2)_48%,rgb(16_12_9/0)_72%)] max-700:bg-[radial-gradient(ellipse_120%_60%_at_30%_76%,rgb(16_12_9/0.7)_0%,rgb(16_12_9/0)_100%),linear-gradient(to_top,rgb(16_12_9/0.97)_0%,rgb(16_12_9/0.9)_36%,rgb(16_12_9/0.55)_58%,rgb(16_12_9/0.12)_80%,rgb(16_12_9/0.45)_100%)]"
      />

      <div className="hero-copy relative z-10 mt-auto pt-[132px]">
        <div className={`${EDGE} pb-8 700:pb-11 1440:pb-14`}>
          <div className={WRAP}>
            <nav aria-label="Breadcrumb" className="hero-rise" style={{ "--d": "60ms" }}>
              <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-cream/60 [text-shadow:0_1px_10px_rgb(16_12_9/0.6)] 700:text-[12.5px]">
                {crumbs.map((c, i) => (
                  <li key={c.name} className="flex items-center gap-2.5">
                    {i > 0 && <span aria-hidden="true" className="pointer-events-none h-[6px] w-[6px] rotate-45 bg-oak" />}
                    {c.href ? (
                      <Link href={c.href} className="rounded-sm outline-none transition-colors hover:text-oak focus-visible:ring-2 focus-visible:ring-oak/60">
                        {c.name}
                      </Link>
                    ) : (
                      <span aria-current="page" className="pointer-events-none text-oak">
                        {c.name}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            <h1
              id="page-title"
              className="pointer-events-none mt-4 max-w-[15em] font-title text-[length:min(9.4vw,38px)] font-[450] leading-[1.08] tracking-[-0.015em] [text-shadow:0_2px_28px_rgb(16_12_9/0.55),0_1px_3px_rgb(16_12_9/0.4)] 700:mt-5 700:text-[48px] 1080:text-[56px] 1440:text-[66px]"
            >
              <span className="hero-mask">
                {/* balanced when it takes two rows on a phone ("Custom laundry / room cabinets") */}
                <span className="hero-line text-balance" style={{ "--d": "140ms" }}>
                  {title}
                </span>
              </span>
              <span className="hero-mask">
                <span className="hero-line" style={{ "--d": "240ms" }}>
                  in {the ? "the " : ""}
                  <em className="font-[450] italic tracking-[-0.01em] text-oak">{place}</em>
                </span>
              </span>
            </h1>

            <p
              className="hero-rise pointer-events-none mt-4 max-w-[34em] text-pretty text-[16.5px] leading-[1.6] text-cream/90 [text-shadow:0_1px_14px_rgb(16_12_9/0.6)] 700:mt-6 700:text-[18px] 1440:text-[19px]"
              style={{ "--d": "420ms" }}
            >
              {lede}
            </p>

            <div className="hero-rise mt-6 flex flex-wrap gap-3 max-550:flex-col 700:mt-8" style={{ "--d": "540ms" }}>
              <PillButton shine center="phone" onClick={() => openStart(room ? { room } : {})} aria-haspopup="dialog">
                {cta}
              </PillButton>
              {phoneHref() && (
                <PillButton look="ghost" center="phone" href={phoneHref()} icon={HiOutlinePhone}>
                  Call <span className="tabular-nums">{phoneDisplay()}</span>
                </PillButton>
              )}
            </div>

            <div className="hero-rise mt-8 border-t border-cream/15 pt-5 700:mt-10 700:pt-6 1080:flex 1080:items-end 1080:justify-between 1080:gap-10" style={{ "--d": "680ms" }}>
              <dl className="pointer-events-none grid grid-cols-2 gap-x-6 gap-y-4 700:flex 700:flex-wrap 700:gap-x-12 1440:gap-x-16">
                {facts.map((f) => (
                  <div key={f.label} className="min-w-0">
                    <dt className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/55 700:text-[11.5px]">{f.label}</dt>
                    <dd className="mt-1.5 font-display text-[17px] font-normal leading-tight text-cream 700:text-[20px] 1440:text-[22px]">{f.value}</dd>
                  </div>
                ))}
              </dl>
              {caption &&
                (caption.href ? (
                  <Link
                    href={caption.href}
                    data-name={caption.name}
                    className="group mt-5 inline-flex max-w-full items-center gap-2.5 rounded-full text-[14px] text-cream/75 outline-none transition-colors hover:text-cream focus-visible:ring-4 focus-visible:ring-oak/45 1080:mt-0 1080:shrink-0 1440:text-[15px]"
                  >
                    <span className="pointer-events-none truncate underline decoration-cream/30 decoration-1 underline-offset-[5px] transition-[text-decoration-color] group-hover:decoration-oak">
                      {caption.text}
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none grid h-7 w-7 shrink-0 place-items-center rounded-full border border-cream/25 transition-[rotate,background-color,border-color,color] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:border-oak group-hover:bg-oak group-hover:text-ink"
                    >
                      <HiArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ) : (
                  <p className="pointer-events-none mt-5 text-[14px] text-cream/60 1080:mt-0 1440:text-[15px]">{caption.text}</p>
                ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
