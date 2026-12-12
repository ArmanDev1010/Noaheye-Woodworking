"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { HiArrowUpRight, HiStar } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";

// What clients say (12-12, the user: "take heavy inspiration from LeTara or
// Vista"). Vista's, on the night: the heading at the left with the way to
// start (and to his reviews on Google and Houzz once he sends the links),
// the reviews drifting in two columns beside it, one up and one down at its
// own pace, fading in and out at the window's top and bottom; on a phone two
// rows sliding across, one each way. Nothing to press on them, no stopping.
// The reviews are ours until his come (data/testimonials: each marked
// Sample): the page passes only those it may show (samples only before
// launch); none, no section. No review markup for search engines.
// 12-13 (the user: "decrease the padding from top and bottom just a bit",
// and "some visuals, so it does not look boring"): 80 / 96px, and behind it
// one of his kitchens at night, the graphite galley with its counters lit,
// dimmed under the night (darker under the words) and drifting a little as
// the page scrolls (Reduce Motion: still).

// the photo behind: his, the lights under the cabinets the only light in it
const BACK = { src: "/images/projects/graphite-galley-kitchen/2.jpg", alt: "" };

// On a phone a row's copy is at least this wide, repeating the reviews if
// need be, so the loop never shows a gap (LeTara's numbers)
const ROW_ITEM = 296; // a card's 284px and the 12px after it
const ROW_MIN = 720;

function Stars() {
  return (
    <span className="flex text-oak" aria-hidden="true">
      {Array.from({ length: 5 }, (_, k) => (
        <HiStar key={k} className="h-4 w-4" />
      ))}
    </span>
  );
}

// one review: the stars, the words, who and where; `compact` (the phone's
// rows) smaller, a long one cut to five lines
function Card({ review, compact }) {
  return (
    <figure className={`flex h-full flex-col rounded-[22px] border border-cream/10 bg-[#17120e]/90 ${compact ? "p-5" : "p-6 1280:p-7"}`}>
      <div className="flex items-center justify-between gap-3">
        <Stars />
        {review.sample && <span className="rounded-full border border-cream/20 px-2.5 py-0.5 text-[11.5px] text-cream/50">Sample</span>}
      </div>
      <blockquote className={`mt-4 flex-1 leading-relaxed text-cream/85 ${compact ? "line-clamp-5 text-[14.5px]" : "text-[16px]"}`}>&ldquo;{review.quote}&rdquo;</blockquote>
      <figcaption className={`flex items-center gap-3 border-t border-cream/10 ${compact ? "mt-4 pt-4" : "mt-5 pt-5"}`}>
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-oak font-display text-[15px] font-semibold text-ink">
          {review.name[0]}
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold">{review.name}</span>
          <span className="block text-[13px] text-cream/50">
            {review.room}, {review.place}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

// a run, written out twice and moved one copy's length (globals.css
// .review-run); the space after each card is its own padding, so a copy is
// exactly half the run. `hidden`: the whole run repeats another
function Run({ reviews, run, time, repeat = 1, compact, hidden, className }) {
  const copy = Array.from({ length: repeat }, () => reviews).flat();
  return (
    <div style={{ "--run": run, "--time": `${time}s` }} className={`review-run ${className}`} aria-hidden={hidden || undefined}>
      {[0, 1].map((half) =>
        copy.map((review, i) => (
          <div key={`${half}-${i}-${review.name}`} aria-hidden={(!hidden && (half === 1 || i >= reviews.length)) || undefined} className="review-item">
            <Card review={review} compact={compact} />
          </div>
        )),
      )}
    </div>
  );
}

export default function Testimonials({ reviews, links: where = {} }) {
  const { openStart } = useStartDialog();
  const section = useRef(null);
  const back = useRef(null);

  // the photo drifts as the section passes (a fifth of the scroll, slower than the page)
  useEffect(() => {
    const el = section.current;
    const img = back.current;
    if (!el || !img) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let near = false;
    const frame = () => {
      raf = 0;
      if (still.matches) {
        img.style.transform = "";
        return;
      }
      const r = el.getBoundingClientRect();
      // -1 as it comes in at the foot, 1 as it leaves at the top
      const t = Math.max(-1, Math.min(1, (window.innerHeight / 2 - (r.top + r.height / 2)) / ((window.innerHeight + r.height) / 2)));
      img.style.transform = `translate3d(0, ${(t * r.height * 0.1).toFixed(1)}px, 0)`;
    };
    const ask = () => {
      if (near && !raf) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      ask();
    });
    io.observe(el);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  const n = reviews.length;
  if (!n) return null;
  const shift = (k) => [...reviews.slice(k % n), ...reviews.slice(0, k % n)];
  const repeat = Math.max(1, Math.ceil(ROW_MIN / (n * ROW_ITEM)));
  const column = "flex flex-col [&>.review-item]:pb-4";
  const row = "flex w-max [&>.review-item]:w-[284px] [&>.review-item]:pr-3";
  const links = [
    ["Google", where.google],
    ["Houzz", where.houzz],
  ].filter(([, href]) => href);

  return (
    <section ref={section} className="relative isolate overflow-hidden bg-[#100c09] text-cream" aria-labelledby="reviews-title">
      {/* his kitchen at night behind it all */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div ref={back} className="absolute inset-x-0 -inset-y-[12%] will-change-transform">
          <Image src={BACK.src} alt={BACK.alt} fill sizes="100vw" className="object-cover object-[50%_58%] opacity-[0.7]" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#100c09_0%,rgb(16_12_9/0.84)_32%,rgb(16_12_9/0.42)_66%,rgb(16_12_9/0.55)_100%)] max-1080:bg-[linear-gradient(180deg,rgb(16_12_9/0.88)_0%,rgb(16_12_9/0.8)_30%,rgb(16_12_9/0.45)_62%,rgb(16_12_9/0.7)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#100c09_0%,transparent_18%,transparent_84%,#100c09_100%)]" />
      </div>
      <div className={`${EDGE} py-20 700:py-24`}>
        <div className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-12 1080:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] 1080:items-center 1080:gap-16`}>
          <div>
            <h2
              id="reviews-title"
              className="pointer-events-none max-w-[11em] text-balance font-display text-[34px] font-normal leading-[1.05] tracking-[-0.025em] [overflow-wrap:break-word] 700:text-[46px] 1440:text-[54px]"
            >
              What our clients say
            </h2>
            <p className="pointer-events-none mt-5 max-w-[26em] text-pretty text-[17px] leading-relaxed text-cream/70 700:text-[18px]">
              Kitchens, closets and vanities across Los Angeles, in the words of the people who open them every day.
            </p>
            {links.length > 0 && (
              <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                {links.map(([name, href]) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 rounded-sm text-[15px] font-semibold text-oak outline-none hover:text-cream focus-visible:ring-2 focus-visible:ring-oak"
                  >
                    Read them on {name}
                    <HiArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                  </a>
                ))}
              </p>
            )}
            <div className="mt-9 700:mt-10">
              <PillButton onClick={() => openStart()} aria-haspopup="dialog">
                Plan my cabinets
              </PillButton>
            </div>
          </div>

          {/* from 700px: two drifting columns in a window that fits the screen */}
          <div data-clip-ok className="pointer-events-none relative grid h-[clamp(420px,calc(100*var(--vh)-260px),580px)] grid-cols-2 gap-4 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)] max-700:hidden">
            <Run reviews={reviews} run="review-up" time={n * 9.2} className={column} />
            <Run reviews={shift(Math.ceil(n / 2))} run="review-down" time={n * 10.8} hidden className={column} />
          </div>
        </div>

        {/* a phone: two rows across the whole width, one each way */}
        <div data-clip-ok className="pointer-events-none -mx-3 mt-12 grid gap-3 overflow-hidden 550:-mx-4 700:hidden">
          <Run reviews={reviews} run="review-left" time={n * repeat * 9.2} repeat={repeat} compact className={row} />
          <Run reviews={shift(Math.floor(n / 2))} run="review-right" time={n * repeat * 10.4} repeat={repeat} compact hidden className={row} />
        </div>
      </div>
    </section>
  );
}
