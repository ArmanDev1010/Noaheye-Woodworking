"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import { EDGE, SECTION, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { roomOf } from "@/data/start";
import { serviceOf } from "@/lib/projects/fields";

// How far back a card sinks for each one lying over it
const SINK = 0.028;

// What we build, under the hero. Third version (12-13, the user: the
// drawings on the cards "dont look that great… think of something more
// creative"): the rooms as a stack. Each is a card of its own, his photo
// large beside what we build in that room, with a button to plan it and, when
// the Projects page has some, one to see them. Scrolling, each card comes up
// over the one before and stops a tab lower, so the earlier ones stay as
// their names along the top, sinking back a little each time one comes over
// them; at the end the five names stand over the last card like an index,
// and a name brings its card back to the front. No hovering: every card shows
// all of itself. The sizes are in globals.css (.rooms-stack): a card fills
// what the window has under the navbar and the tabs.
export default function Rooms({ rooms }) {
  const { openStart } = useStartDialog();
  const list = useRef(null);

  // the cards sink back as the next ones come over them
  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const items = [...ol.children];
    const cards = items.map((li) => li.firstElementChild);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stick = [];
    let height = 1;
    let raf = 0;
    const measure = () => {
      stick = items.map((li) => parseFloat(getComputedStyle(li).top) || 0);
      height = cards[0]?.offsetHeight || 1;
    };
    const frame = () => {
      raf = 0;
      if (still.matches) {
        cards.forEach((c) => (c.style.transform = ""));
        return;
      }
      // how far each card has come up to its place: 0 a card's height or more below it, 1 there
      const come = items.map((li, i) => Math.min(1, Math.max(0, 1 - (li.getBoundingClientRect().top - stick[i]) / height)));
      let over = 0;
      for (let i = items.length - 1; i >= 0; i--) {
        cards[i].style.transform = over ? `scale(${(1 - SINK * over).toFixed(4)})` : "";
        over += come[i];
      }
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    let near = false;
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near) ask();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(ol);
    const onScroll = () => near && ask();
    const onResize = () => {
      measure();
      ask();
    };
    measure();
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    still.addEventListener?.("change", ask);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      still.removeEventListener?.("change", ask);
    };
  }, []);

  // a name brings its card back to the front: the page goes back to where
  // that card had just come to its place
  const front = (i) => {
    const ol = list.current;
    const li = ol?.children[i];
    if (!li) return;
    const gap = parseFloat(getComputedStyle(ol).getPropertyValue("--gap")) || 0;
    const card = li.firstElementChild.offsetHeight;
    const top = ol.getBoundingClientRect().top + window.scrollY + i * (card + gap) - (parseFloat(getComputedStyle(li).top) || 0);
    if (Math.abs(top - window.scrollY) < 4) return;
    window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section className="bg-paper" aria-labelledby="rooms-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          <div className="grid gap-5 1080:grid-cols-[minmax(0,1fr)_auto] 1080:items-end 1080:gap-10">
            <h2
              id="rooms-title"
              className="pointer-events-none max-w-[13em] text-balance font-display text-[34px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[46px] 1440:text-[54px]"
            >
              Custom cabinets for every room
            </h2>
            <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:mb-1.5 1080:max-w-[540px] 1080:text-balance">
              Each one drawn for its room and built to its measurements in our Los Angeles shop. Pick a room to start planning yours.
            </p>
          </div>

          <ol ref={list} className="rooms-stack mt-10 700:mt-14 1440:mt-16" style={{ "--n": rooms.length }}>
            {rooms.map((r, i) => {
              const noun = roomOf(r.room)?.noun ?? "project";
              const plural = serviceOf(r.room)?.label.toLowerCase();
              const plan = () => openStart({ room: r.room });
              const see = r.count > 0 && plural ? { href: `/projects?service=${r.room}`, label: `See our ${plural}` } : null;
              return (
                <li key={r.room} style={{ "--i": i }} className="pointer-events-none">
                  <article
                    aria-labelledby={`room-${r.room}`}
                    className="pointer-events-auto relative flex h-[var(--card)] origin-top flex-col overflow-hidden rounded-[22px] bg-bark text-cream shadow-[0_-14px_36px_-22px_rgb(16_12_9/0.75)] will-change-transform 1080:grid 1080:grid-cols-[minmax(360px,37%)_minmax(0,1fr)] 1080:grid-rows-[var(--tab)_minmax(0,1fr)]"
                  >
                    {/* the tab: its name, which brings it to the front once others lie over it */}
                    <h3 id={`room-${r.room}`} className="flex h-[var(--tab)] shrink-0 1080:col-start-1 1080:row-start-1">
                      <button
                        type="button"
                        onClick={() => front(i)}
                        className="flex h-full w-full min-w-0 items-center border-b border-cream/[0.14] px-5 text-left font-display text-[21px] font-medium tracking-[-0.015em] text-cream outline-none focus-visible:bg-cream/[0.07] 700:px-6 700:text-[24px] 1080:px-7 1440:px-9 1440:text-[28px]"
                      >
                        <span className="pointer-events-none truncate">{r.title}</span>
                      </button>
                    </h3>

                    {/* his photo: opens the questions as the button does; on a phone the
                        link to the room's projects sits on it, to leave the photo its room */}
                    <div className="relative min-h-0 flex-1 overflow-hidden 1080:col-start-2 1080:row-span-2 1080:row-start-1">
                      <button type="button" tabIndex={-1} aria-hidden="true" onClick={plan} className="group/photo absolute inset-0 block overflow-hidden">
                        <Image
                          src={r.photo.src}
                          alt={r.photo.alt}
                          fill
                          sizes="(min-width: 1080px) 60vw, 100vw"
                          className="pointer-events-none object-cover [object-position:var(--fp)] transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] motion-safe:group-hover/photo:scale-[1.03] 1080:[object-position:var(--f)]"
                          style={{ "--f": r.photo.focus ?? "50% 50%", "--fp": r.photo.phone ?? r.photo.focus ?? "50% 50%" }}
                        />
                      </button>
                      {see && (
                        <Link
                          href={see.href}
                          data-name="Projects"
                          className="absolute bottom-3 right-3 inline-flex h-10 items-center gap-2 rounded-full bg-[#100c09]/55 pl-4 pr-1 font-display text-[12px] font-semibold uppercase tracking-[0.1em] text-cream outline-none backdrop-blur-md focus-visible:ring-4 focus-visible:ring-oak/45 700:hidden"
                        >
                          <span className="pointer-events-none">{see.label}</span>
                          <span className="pointer-events-none grid h-8 w-8 place-items-center rounded-full bg-cream text-ink">
                            <HiArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </Link>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-col gap-5 p-5 700:p-6 1080:col-start-1 1080:row-start-2 1080:justify-between 1080:gap-6 1080:px-7 1080:pb-7 1080:pt-6 1440:px-9 1440:pb-9 1440:pt-7">
                      <div className="pointer-events-none">
                        <p className="max-w-[34em] text-pretty text-[15.5px] leading-relaxed text-cream/80 700:text-[16.5px] 1440:text-[17.5px]">{r.text}</p>
                        <ul className="mt-5 grid grid-cols-[repeat(3,minmax(0,1fr))] gap-x-5 text-[14.5px] leading-snug text-cream max-700:hidden 1080:mt-6 1080:grid-cols-[minmax(0,1fr)] 1440:text-[15.5px] [@media(max-height:819px)]:hidden">
                          {r.includes.map((x) => (
                            <li key={x} className="border-t border-cream/[0.14] py-2.5 1440:py-3">
                              {x}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <PillButton look="oak" size="sm" onClick={plan} aria-haspopup="dialog">
                          Plan my {noun}
                        </PillButton>
                        {see && (
                          <Link
                            href={see.href}
                            data-name="Projects"
                            className="group/see inline-flex items-center gap-2.5 rounded-full font-display text-[12.5px] font-semibold uppercase tracking-[0.1em] text-cream outline-none focus-visible:ring-4 focus-visible:ring-oak/45 max-700:hidden"
                          >
                            <span className="pointer-events-none">{see.label}</span>
                            <span className="pointer-events-none grid h-8 w-8 place-items-center rounded-full border border-cream/35 transition-[rotate,border-color] duration-500 ease-[var(--ease-out-soft)] group-hover/see:rotate-45 group-hover/see:border-cream">
                              <HiArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
