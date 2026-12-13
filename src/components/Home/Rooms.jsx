"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HiArrowRight, HiPlus } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import { EDGE, SECTION, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { roomOf } from "@/data/start";
import { SERVICES } from "@/lib/projects/fields";

// The first play's length and a reopening's (globals.css, .room-card)
const PLAY_MS = 3500;
const REPLAY_MS = 3300;
// how long the pointer rests on a closed room before it opens
const INTENT_MS = 110;

// What we build, under the hero. 12-13 (the user's third word on it: the grid
// was "to much alike the projects section… be creative"): the rooms side by
// side as tall panels of his photos, one open at a time, the others narrow
// strips with their names; pointing at a strip (or tapping, or reaching it
// with the keyboard) opens it, the others giving it room, and its cabinets
// draw themselves over the photo again, as a shop drawing (traced on his
// photo: data/homeRooms.js), then go. Its words come in once it's open: what
// we build there, "Plan my …" (the Start dialog with the room) and his
// projects of that room when he has some. On a phone the strips are stacked
// and open downward. The first time the row is a third in view the open
// room plays from the dark: its lines first, then the photo through them.
// The photo inside a panel is as wide as an open one and centred on it, so
// opening uncovers it instead of scaling it. Reduce Motion: the panels
// change at once and the drawing fades in place.
export default function Rooms({ rooms }) {
  const { openStart } = useStartDialog();
  const row = useRef(null);
  const panels = useRef([]);
  const timers = useRef({});
  const intent = useRef(0);
  const seen = useRef(false);
  const [open, setOpen] = useState(0);

  // the open panel's width (and a phone's open height) for the photos inside
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const fit = () => {
      const cs = getComputedStyle(el);
      const closed = parseFloat(cs.getPropertyValue("--cw")) || 0;
      const gap = parseFloat(cs.columnGap) || 0;
      el.style.setProperty("--ow", `${Math.max(0, el.clientWidth - (rooms.length - 1) * (closed + gap)).toFixed(1)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rooms.length]);

  // a panel's drawing: from the dark the first time, over the photo after
  const play = useCallback((i, first = false) => {
    const el = panels.current[i];
    if (!el) return;
    clearTimeout(timers.current[i]);
    el.dataset.draw = first ? "go" : "wait-re";
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!first) el.dataset.draw = "re";
        timers.current[i] = setTimeout(() => (el.dataset.draw = "done"), first ? PLAY_MS : REPLAY_MS);
      }),
    );
  }, []);

  // the first play, when a third of the row is in view (one already on the
  // screen when the page opens stays as it is)
  useEffect(() => {
    const el = row.current;
    const first = panels.current[0];
    if (!el || !first) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      seen.current = true;
      return;
    }
    first.dataset.draw = "wait";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        seen.current = true;
        play(0, true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    const all = timers.current;
    return () => {
      io.disconnect();
      Object.values(all).forEach(clearTimeout);
    };
  }, [play]);

  const choose = (i) => {
    clearTimeout(intent.current);
    if (i === open) return;
    setOpen(i);
    if (seen.current) play(i);
    else {
      // opened before the row's first play: no play from the dark for it
      seen.current = true;
      panels.current[0].dataset.draw = "done";
      play(i);
    }
  };

  return (
    <section className="bg-paper" aria-labelledby="rooms-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          <div className="grid gap-5 1080:grid-cols-[minmax(0,1fr)_auto] 1080:items-end 1080:gap-10">
            <h2
              id="rooms-title"
              className="pointer-events-none max-w-[13em] text-balance font-display text-[31px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[42px] 1440:text-[48px]"
            >
              Custom cabinets for every room
            </h2>
            <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:mb-1.5 1080:max-w-[540px] 1080:text-balance">
              Each one drawn for its room and built to its measurements in our Los Angeles shop. Pick a room to start planning yours.
            </p>
          </div>

          <ul
            ref={row}
            className="rooms-row mt-10 flex flex-col gap-2.5 [--cw:76px] [--oh:clamp(430px,120vw,520px)] h-[calc(var(--oh)+4*(var(--cw)+10px))] 550:[--oh:540px] 700:mt-14 700:h-[clamp(460px,calc(64*var(--svh)),600px)] 700:flex-row 700:[--cw:76px] 1080:[--cw:92px] 1440:mt-16 1440:[--cw:104px]"
          >
            {rooms.map((r, i) => {
              const on = i === open;
              const noun = roomOf(r.room)?.noun ?? "project";
              const service = SERVICES.find((x) => x.slug === r.room);
              return (
                <li
                  key={r.room}
                  ref={(el) => (panels.current[i] = el)}
                  data-open={on ? "" : undefined}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse" || on) return;
                    clearTimeout(intent.current);
                    intent.current = setTimeout(() => choose(i), INTENT_MS);
                  }}
                  onPointerLeave={() => clearTimeout(intent.current)}
                  className={`room-card room-panel group relative min-h-0 min-w-0 overflow-hidden rounded-[22px] bg-[#100c09] text-cream [transform:translateZ(0)]`}
                >
                  {/* his photo and its drawing, as wide (on a phone, as tall) as an open panel, centred on this one */}
                  <span className="pointer-events-none absolute left-1/2 top-1/2 block h-[var(--oh)] w-full -translate-x-1/2 -translate-y-1/2 700:h-full 700:w-[var(--ow,100%)]">
                    <Image
                      src={r.photo.src}
                      alt={r.photo.alt}
                      fill
                      sizes="(min-width: 700px) 70vw, 100vw"
                      className="room-photo object-cover [object-position:var(--fp)] 700:[object-position:var(--f)]"
                      style={{ "--f": r.photo.focus ?? "50% 50%", "--fp": r.photo.phone ?? r.photo.focus ?? "50% 50%" }}
                    />
                    <span aria-hidden="true" className="room-veil absolute inset-0 block bg-[#100c09]" />
                    <Drawing photo={r.photo} lines={r.lines} />
                  </span>
                  {/* closed: the photo darker; open: dark only under the words */}
                  <span aria-hidden="true" className="room-shade pointer-events-none absolute inset-0 bg-[#100c09]" />
                  <span
                    aria-hidden="true"
                    className="room-foot pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100c09]/95 via-[#100c09]/35 to-[#100c09]/0"
                  />

                  {/* closed: its name, across a phone's strip and up a wide one's */}
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    onFocus={() => choose(i)}
                    aria-expanded={on}
                    aria-controls={`room-${r.room}`}
                    tabIndex={on ? -1 : 0}
                    className={`room-name absolute inset-0 z-[2] flex items-center justify-between gap-3 px-5 text-left outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/70 700:flex-col-reverse 700:items-center 700:justify-between 700:px-0 700:py-6 ${on ? "pointer-events-none" : ""}`}
                  >
                    <span className="pointer-events-none font-display text-[19px] font-medium leading-none tracking-[-0.01em] 700:[writing-mode:vertical-rl] 700:rotate-180 1080:text-[20px] 1440:text-[22px]">
                      {r.title}
                    </span>
                    <span className="pointer-events-none grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cream/35 text-cream transition-colors duration-300 group-hover:border-oak group-hover:bg-oak group-hover:text-ink 1440:h-10 1440:w-10">
                      <HiPlus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>

                  {/* open: what we build there; laid out at an open panel's width so it never reflows */}
                  <div
                    id={`room-${r.room}`}
                    inert={!on}
                    className="room-words absolute bottom-0 left-0 z-[3] w-full p-5 550:p-6 700:w-[var(--ow,100%)] 1080:p-8 1440:p-10"
                  >
                    <div className="grid gap-5 1440:grid-cols-[minmax(0,1fr)_auto] 1440:items-end 1440:gap-8">
                      <div className="min-w-0 max-w-[34em]">
                        <h3 className="pointer-events-none font-display text-[26px] font-medium leading-[1.08] tracking-[-0.02em] text-cream 700:text-[30px] 1440:text-[36px]">
                          {r.title}
                        </h3>
                        <p className="pointer-events-none mt-2.5 text-pretty text-[15.5px] leading-relaxed text-cream/80 1440:text-[16.5px]">{r.text}</p>
                        <ul className="pointer-events-none mt-4 flex flex-wrap gap-1.5">
                          {r.includes.map((t) => (
                            <li key={t} className="rounded-full border border-cream/20 bg-cream/[0.06] px-3 py-1.5 text-[13px] leading-none text-cream/85 backdrop-blur-sm 1440:text-[13.5px]">
                              {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                        <PillButton size="sm" onClick={() => openStart({ room: r.room })} aria-haspopup="dialog">
                          Plan my {noun}
                        </PillButton>
                        {r.count > 0 && service && (
                          <Link
                            href={`/projects?service=${r.room}`}
                            data-name={service.label}
                            className="group/see inline-flex items-center gap-2 whitespace-nowrap text-[14.5px] font-medium text-cream underline decoration-oak decoration-2 underline-offset-[6px] outline-none hover:text-oak focus-visible:ring-4 focus-visible:ring-oak/50"
                          >
                            See our {service.label.toLowerCase()}
                            <HiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/see:translate-x-0.5" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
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
