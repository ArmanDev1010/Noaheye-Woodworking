"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import Eyebrow from "@/components/UI/Eyebrow";
import PhotoLines from "@/components/UI/PhotoLines";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";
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
// four (a room's page, the other rooms): one row of four from 1080px
const FOUR = { cls: "1080:col-span-3", sizes: "(min-width: 1080px) 25vw, (min-width: 700px) 50vw, 100vw" };
// six (the homepage and a town's page, since the home office, 12-20): the
// kitchen wide beside the closet, then a row of four; on a tablet three rows
// of two (the kitchen no longer across both columns, so none is left alone)
const SIX = [{ ...PLACES[0], cls: "1080:col-span-7", sizes: "(min-width: 1080px) 58vw, (min-width: 700px) 50vw, 100vw" }, PLACES[1], FOUR, FOUR, FOUR, FOUR];
const placeOf = (n, i) => (n === 4 ? FOUR : n === 6 ? SIX[i] : PLACES[i]);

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
// gone ("the drawn structures dont look that great"). The lines draw
// themselves with Reduce Motion on too (12-19, the user, on their phone,
// which has it on: "you dont see the lines actually being drawn"; as the
// hero's rolling word).
//
// 12-20: each card goes to its room's page (data/servicePages.js) where it
// has one (`links`: room → path), else it opens the Start dialog as before.
// A room's page and a town's page show it too, with their own heading.
export default function Rooms({
  rooms,
  links = {},
  eyebrow = "What we build",
  title = "Made for the room it goes in",
  line = "Kitchens, closets, vanities, laundry rooms, bars and home offices, each one drawn for its room and built to its measurements in our Los Angeles shop. Pick a room to see more.",
  id = "rooms-title",
  className = "bg-paper",
}) {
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
    <section className={className} aria-labelledby={id}>
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          {/* centred (12-18, the user: the titles not always on the left) */}
          <div className="flex flex-col items-center text-center">
            <Eyebrow center>{eyebrow}</Eyebrow>
            <h2
              id={id}
              className={`pointer-events-none mt-4 max-w-[13em] text-ink ${TITLE}`}
            >
              {title}
            </h2>
            {line && (
              <p className="pointer-events-none mt-5 max-w-[34em] text-balance text-[17px] leading-relaxed text-muted 700:text-[18px]">
                {line}
              </p>
            )}
          </div>

          <ul
            ref={list}
            className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 550:gap-4 700:mt-14 700:grid-cols-[repeat(2,minmax(0,1fr))] 1080:grid-cols-[repeat(12,minmax(0,1fr))] 1080:auto-rows-[minmax(clamp(300px,calc(38*var(--vh)),380px),auto)] 1440:mt-16"
          >
            {rooms.map((r, i) => {
              const noun = roomOf(r.room)?.noun ?? "project";
              const place = placeOf(rooms.length, i);
              const href = links[r.room];
              return (
                <li key={r.room} className={`min-w-0 ${place?.cls ?? "1080:col-span-4"}`}>
                  <div className="room-card group relative flex h-full min-h-[400px] flex-col justify-end overflow-hidden rounded-[22px] bg-[#100c09] p-4 text-cream [transform:translateZ(0)] 550:p-5 700:min-h-[380px] 1080:min-h-0 1440:p-6">
                    {/* the photo and its drawing, zooming together when pointed at */}
                    <span className="pointer-events-none absolute inset-0 block transition-transform duration-[1400ms] ease-[var(--ease-out-soft)] motion-safe:group-hover:scale-[1.045]">
                      <Image
                        src={r.photo.src}
                        alt={r.photo.alt}
                        fill
                        sizes={place?.sizes ?? "(min-width: 1080px) 33vw, 100vw"}
                        className="room-photo object-cover [object-position:var(--fp)] 700:[object-position:var(--f)]"
                        style={{ "--f": r.photo.focus ?? "50% 50%", "--fp": r.photo.phone ?? r.photo.focus ?? "50% 50%" }}
                      />
                      <span aria-hidden="true" className="room-veil absolute inset-0 block bg-[#100c09]" />
                      <PhotoLines photo={r.photo} lines={r.lines} />
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100c09]/90 via-[#100c09]/20 to-[#100c09]/5"
                    />

                    {/* the whole card goes to the room's page, or opens the
                        Start dialog with this room */}
                    {href ? (
                      <Link
                        href={href}
                        aria-label={r.title}
                        data-name={r.title}
                        className="absolute inset-0 z-[1] rounded-[22px] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/70"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => openStart({ room: r.room })}
                        aria-haspopup="dialog"
                        aria-label={`${r.title}: plan my ${noun}`}
                        className="absolute inset-0 z-[1] rounded-[22px] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/70"
                      />
                    )}

                    <div className="pointer-events-none relative z-[2] flex items-end justify-between gap-5">
                      <div className="min-w-0">
                        <h3 className="pointer-events-none font-title text-[27px] font-[500] leading-[1.12] tracking-[-0.01em] text-cream 1080:text-[24px] 1280:text-[28px] 1600:text-[32px]">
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

