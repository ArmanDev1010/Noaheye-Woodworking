"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { roomOf } from "@/data/start";

// Where each card sits: from 1080px two rows that fit on one screen, the
// kitchen wide beside the closet, then three of a size; on a tablet the
// kitchen across both columns, the others two by two; on a phone one after
// another.
const PLACES = [
  { cls: "700:col-span-2 1080:col-span-7", sizes: "(min-width: 1080px) 58vw, 100vw" },
  { cls: "1080:col-span-5", sizes: "(min-width: 1080px) 42vw, (min-width: 700px) 50vw, 100vw" },
  { cls: "1080:col-span-4", sizes: "(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" },
  { cls: "1080:col-span-4", sizes: "(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" },
  { cls: "1080:col-span-4", sizes: "(min-width: 1080px) 33vw, (min-width: 700px) 50vw, 100vw" },
];

// The play's length (globals.css, .room-card) and the wait between cards
// that come into view together
const PLAY_MS = 3500;
const STAGGER_MS = 170;

// What we build, under the hero. The 12-12 layout (the user, 12-13: "I would
// like the structure of the previous one… something creative with the
// animation"): every room at once, his photo of each, the kitchen wide beside
// the closet, then three of a size; the whole card opens the Start dialog with
// its room picked, as the navbar's Services panel does. What's new is how a
// card comes in, the hero's idea in two dimensions: once a card is a third in
// view, its own cabinets draw themselves on the dark in fine oak lines, left
// to right like a plotter's pen (traced on his photo: data/homeRooms.js), then
// the photo comes through under them, the lines turning white over it a
// moment before they go, so the drawing lands on the cabinets it drew.
// Pointed at with a mouse (or reached with the keyboard), the drawing comes
// back over the photo. The small oblique drawings of the 12-12 version are
// gone ("the drawn structures dont look that great"). Reduce Motion: the
// lines and the photo fade in place, nothing is drawn or moves.
export default function Rooms({ rooms }) {
  const { openStart } = useStartDialog();
  const list = useRef(null);

  // each card plays once, the first time a third of it is in view; one
  // already on the screen when the page opens stays as it is
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const cards = [...ul.querySelectorAll(".room-card")];
    const timers = [];
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target)
          .sort((a, b) => cards.indexOf(a) - cards.indexOf(b))
          .forEach((card, k) => {
            io.unobserve(card);
            timers.push(
              setTimeout(() => {
                card.dataset.draw = "go";
                timers.push(setTimeout(() => (card.dataset.draw = "done"), PLAY_MS));
              }, k * STAGGER_MS),
            );
          });
      },
      { threshold: 0.35 },
    );
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        card.dataset.draw = "done";
        return;
      }
      card.dataset.draw = "wait";
      io.observe(card);
    });
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <section className="bg-paper" aria-labelledby="rooms-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          <div className="grid gap-5 1080:grid-cols-[minmax(0,1fr)_auto] 1080:items-end 1080:gap-10">
            <div>
              <Eyebrow>What we build</Eyebrow>
              <h2
                id="rooms-title"
                className="pointer-events-none mt-4 max-w-[13em] text-balance font-display text-[31px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[42px] 1440:text-[48px]"
              >
                Custom cabinets for every room
              </h2>
            </div>
            <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:mb-1.5 1080:max-w-[540px] 1080:text-balance">
              Each one drawn for its room and built to its measurements in our Los Angeles shop. Pick a room to start planning yours.
            </p>
          </div>

          <ul
            ref={list}
            className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 550:gap-4 700:mt-14 700:grid-cols-[repeat(2,minmax(0,1fr))] 1080:grid-cols-[repeat(12,minmax(0,1fr))] 1080:auto-rows-[minmax(clamp(300px,calc(38*var(--vh)),380px),auto)] 1440:mt-16"
          >
            {rooms.map((r, i) => {
              const noun = roomOf(r.room)?.noun ?? "project";
              return (
                <li key={r.room} className={`min-w-0 ${PLACES[i]?.cls ?? "1080:col-span-4"}`}>
                  <div className="room-card group relative flex h-full min-h-[400px] flex-col justify-end overflow-hidden rounded-[22px] bg-[#100c09] p-4 text-cream [transform:translateZ(0)] 550:p-5 700:min-h-[380px] 1080:min-h-0 1440:p-6">
                    {/* the photo and its drawing, zooming together when pointed at */}
                    <span className="pointer-events-none absolute inset-0 block transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] motion-safe:group-hover:scale-[1.045]">
                      <Image
                        src={r.photo.src}
                        alt={r.photo.alt}
                        fill
                        sizes={PLACES[i]?.sizes ?? "(min-width: 1080px) 33vw, 100vw"}
                        className="room-photo object-cover [object-position:var(--fp)] 700:[object-position:var(--f)]"
                        style={{ "--f": r.photo.focus ?? "50% 50%", "--fp": r.photo.phone ?? r.photo.focus ?? "50% 50%" }}
                      />
                      <span aria-hidden="true" className="room-veil absolute inset-0 block bg-[#100c09]" />
                      <Drawing photo={r.photo} lines={r.lines} />
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100c09]/90 via-[#100c09]/20 to-[#100c09]/5"
                    />

                    {/* the whole card opens the Start dialog with this room */}
                    <button
                      type="button"
                      onClick={() => openStart({ room: r.room })}
                      aria-haspopup="dialog"
                      aria-label={`${r.title}: plan my ${noun}`}
                      className="absolute inset-0 z-[1] rounded-[22px] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/70"
                    />

                    <div className="pointer-events-none relative z-[2] flex items-end justify-between gap-5">
                      <div className="min-w-0">
                        <h3 className="pointer-events-none font-display text-[25px] font-medium leading-[1.1] tracking-[-0.02em] text-cream 1080:text-[22px] 1280:text-[26px] 1600:text-[30px]">
                          {r.title}
                        </h3>
                        <p className="pointer-events-none mt-1.5 text-[15px] leading-relaxed text-cream/75 1440:text-[16px]">{r.line}</p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none grid h-11 w-11 shrink-0 place-items-center rounded-full bg-oak text-ink transition-[rotate] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-has-[:focus-visible]:rotate-45 1440:h-12 1440:w-12"
                      >
                        <HiArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

// The photo's cabinets as lines, laid exactly over the photo: the svg takes
// the size and place the photo is drawn at (object-fit: cover round its
// object-position, read from the image itself so a phone's crop is followed
// too), its strokes a steady 1.15px whatever the photo's scale. Each line's
// turn (--i, 0 to 1) is how far across the photo its middle is.
function Drawing({ photo, lines }) {
  const svg = useRef(null);
  const paths = useMemo(() => {
    const mids = lines.map((l) => (l[0] + l[2]) / 2);
    const lo = Math.min(...mids);
    const span = Math.max(1, Math.max(...mids) - lo);
    return lines.map((l, k) => ({ d: `M${l[0]} ${l[1]}L${l[2]} ${l[3]}`, i: ((mids[k] - lo) / span).toFixed(3) }));
  }, [lines]);

  useEffect(() => {
    const el = svg.current;
    const box = el?.parentElement;
    const img = box?.querySelector("img");
    if (!el || !box || !img) return;
    const fit = () => {
      const W = box.clientWidth;
      const H = box.clientHeight;
      if (!W || !H) return;
      const [fx, fy] = getComputedStyle(img)
        .objectPosition.split(" ")
        .map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
      const s = Math.max(W / photo.w, H / photo.h);
      const dw = photo.w * s;
      const dh = photo.h * s;
      el.style.left = `${((W - dw) * (fx ?? 0.5)).toFixed(1)}px`;
      el.style.top = `${((H - dh) * (fy ?? 0.5)).toFixed(1)}px`;
      el.style.width = `${dw.toFixed(1)}px`;
      el.style.height = `${dh.toFixed(1)}px`;
      el.style.setProperty("--sw", (1.15 / s).toFixed(3));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [photo]);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      viewBox={`0 0 ${photo.w} ${photo.h}`}
      preserveAspectRatio="none"
      className="room-lines absolute left-0 top-0 h-full w-full overflow-visible"
      fill="none"
    >
      {paths.map((p, k) => (
        <path key={k} d={p.d} pathLength="1" style={{ "--i": p.i }} />
      ))}
    </svg>
  );
}
