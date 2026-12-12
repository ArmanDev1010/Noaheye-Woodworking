"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import { EDGE, SECTION, WRAP } from "@/components/UI/wrap";

// The 3D planner on the homepage, live (12-12; the user, point 2: the
// screenshots were "nothing special… think of very creative ideas", maybe
// seeing "how that would work"). Not a picture of the planner: the planner
// itself, in a frame (/planner/index.html?embed=1, its storage in memory so
// the visitor's own room at /design is never touched; its own buttons
// hidden, ours here drive it through its bridge's `embed`).
// As it comes into view it builds a kitchen the way a customer would: seen
// from above like a plan, the cabinets go in one by one along the walls
// while the estimate beside it follows each one, and the camera comes down
// into the 3D room (a few seconds, once). Then it's theirs: turn it (drag,
// a swipe sideways, the arrow keys), see it as the plan or wall by wall,
// switch the door style, the doors' wood and the boxes, and the estimate
// moves with them. Every figure is the planner's own estimate for that
// kitchen, worked out on the server with the prices saved at /admin/prices
// (page.js): after each cabinet, and for each style and material.
// Its title has "kitchen cabinets" in it (point 6, search: people look for a
// "3D kitchen cabinet designer"; the kitchen is what it shows).
// Reduce Motion: the finished kitchen, no build. Without script: a still of
// it (`poster`) and the estimate.

const PLAY = { first: 350, per: 120, tilt: 3800 }; // ms
const FROM = { yaw: 0, pitch: 1.45 }; // straight down, wall A at the top, as the plan
const TO = { yaw: -0.55, pitch: 0.62 }; // where the planner's 3D opens
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

const VIEWS = [
  ["top", "Plan"],
  ["front", "Walls"],
  ["3d", "3D"],
];
const STYLES = [
  ["regular", "With pulls"],
  ["gola", "Handleless"],
];
// the doors' and boxes' look, beside their names (ids from the price list;
// one added at /admin/prices gets no swatch)
const SWATCH = {
  painted: "#f4f0e8",
  oak: "#d2b384",
  walnut: "#76513a",
  melamine: "#ecebe8",
  plywood: "#dcc39b",
};

export default function PlannerLive({ demo, poster }) {
  const { room, choices, table, steps, start, count } = demo;
  const frame = useRef(null);
  const stage = useRef(null);
  const bridge = useRef(null);
  const raf = useRef(0);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  // wait (not built yet), play (building), done
  const [phase, setPhase] = useState("wait");
  const [built, setBuilt] = useState(steps.length);
  const [view, setView] = useState("3d");
  const [walls, setWalls] = useState([]);
  const [wall, setWall] = useState(-1);
  const [pick, setPick] = useState(start);

  useEffect(() => setMounted(true), []);

  const embed = () => bridge.current?.embed;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the planner's frame has loaded: our kitchen in it, waiting to be built
  const init = useCallback(() => {
    if (bridge.current) return;
    const b = frame.current?.contentWindow?.noaheyeBridge;
    if (!b?.embed) return;
    bridge.current = b;
    try {
      b.setChoices?.(choices);
      b.embed.show(room);
      b.setMaterials?.({ box: start.box, doors: start.doors });
      b.embed.style(start.style);
      if (reduced()) {
        b.embed.build(b.embed.count());
        b.embed.settle();
        setPhase("done");
      } else {
        b.embed.build(0);
        b.embed.look(FROM.yaw, FROM.pitch);
        setBuilt(0);
      }
      setReady(true);
    } catch (error) {
      // the planner changed under us: the still stays
      console.error("[home] the live planner couldn't start", error);
      bridge.current = null;
    }
  }, [choices, room, start]);

  // (a frame already loaded before this page's script came in)
  useEffect(() => {
    if (!mounted) return;
    const f = frame.current;
    if (f?.contentDocument?.readyState === "complete") init();
  }, [mounted, init]);

  // the build: once, when the drawing is well in view
  const finish = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const e = embed();
    if (!e) return;
    e.build(e.count());
    e.settle();
    setBuilt(steps.length);
    setPhase("done");
  }, [steps.length]);

  useEffect(() => {
    if (!ready || phase !== "wait") return;
    const el = stage.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const e = embed();
        const n = e.count();
        let shown = 0;
        const t0 = performance.now();
        setPhase("play");
        const tick = (now) => {
          const t = now - t0;
          const k = Math.max(0, Math.min(n, Math.floor((t - PLAY.first) / PLAY.per) + 1));
          if (k !== shown) {
            shown = k;
            e.build(k);
            setBuilt(k);
          }
          const u = smooth(Math.min(1, t / PLAY.tilt));
          e.look(lerp(FROM.yaw, TO.yaw, u), lerp(FROM.pitch, TO.pitch, u));
          if (t >= PLAY.tilt && k >= n) finish();
          else raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ready, phase, finish]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // anything they press during the build ends it first
  const act = (fn) => () => {
    if (!embed()) return;
    if (phase === "play") finish();
    fn(embed());
  };

  const showView = (v) =>
    act((e) => {
      e.view(v);
      setView(v);
      if (v === "front") {
        const list = e.walls();
        setWalls(list);
        setWall(list[0]?.i ?? -1);
      }
    })();
  const stepWall = (d) =>
    act((e) => {
      const at = walls.findIndex((w) => w.i === wall);
      const next = walls[(at + d + walls.length) % walls.length];
      if (!next) return;
      e.wall(next.i);
      setWall(next.i);
    })();
  const choose = (key, value) =>
    act((e) => {
      if (key === "style") e.style(value);
      else bridge.current.setMaterials?.({ [key]: value });
      setPick((p) => ({ ...p, [key]: value }));
    })();

  // turning it: a drag (a swipe sideways on a phone: up and down still
  // scrolls the page), the arrow keys; drawn once a frame
  const drag = useRef(null);
  const pending = useRef({ x: 0, y: 0, f: 0 });
  const turn = (dx, dy) => {
    const p = pending.current;
    p.x += dx;
    p.y += dy;
    if (p.f) return;
    p.f = requestAnimationFrame(() => {
      embed()?.turn(p.x, p.y);
      pending.current = { x: 0, y: 0, f: 0 };
    });
  };
  const turnable = ready && view === "3d";
  const onDown = (ev) => {
    if (!turnable) return;
    if (phase === "play") finish();
    drag.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, mouse: ev.pointerType === "mouse" };
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
  };
  const onMove = (ev) => {
    const d = drag.current;
    if (!d || d.id !== ev.pointerId) return;
    turn(ev.clientX - d.x, d.mouse ? ev.clientY - d.y : 0);
    d.x = ev.clientX;
    d.y = ev.clientY;
  };
  const onUp = (ev) => {
    if (drag.current?.id === ev.pointerId) drag.current = null;
  };
  const onKey = (ev) => {
    if (!turnable) return;
    const k = { ArrowLeft: [-28, 0], ArrowRight: [28, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[ev.key];
    if (!k) return;
    ev.preventDefault();
    if (phase === "play") finish();
    turn(k[0], k[1]);
  };

  // the estimate shown: after each cabinet while it builds, then for what's picked
  const now = phase === "done" || !ready ? table[`${pick.style} ${pick.box} ${pick.doors}`] : null;
  const figure = now ? now.text : built > 0 ? steps[built - 1] : "$0";
  const wallName = walls.find((w) => w.i === wall)?.name ?? "";

  return (
    <section className="relative isolate overflow-hidden bg-[#100c09] text-cream" aria-labelledby="planner-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          {/* as the rooms' heading: the title, its line at the right from 1080 */}
          <div className="grid gap-5 1080:grid-cols-[minmax(0,1fr)_auto] 1080:items-end 1080:gap-10">
            <h2
              id="planner-title"
              className="pointer-events-none max-w-[13em] text-balance font-display text-[34px] font-light leading-[1.05] tracking-[-0.025em] [overflow-wrap:break-word] 700:text-[46px] 1440:text-[54px]"
            >
              Design your kitchen cabinets in 3D
            </h2>
            <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-cream/75 700:text-[18px] 1080:mb-1.5 1080:max-w-[540px] 1080:text-balance">
              This is our planner, running. Turn the kitchen, change the doors and the wood, and watch the estimate follow.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-y-8 700:mt-14 1080:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] 1080:gap-x-10 1440:mt-16 1440:gap-x-14">
            {/* the planner */}
            <div
              ref={stage}
              className="relative h-[clamp(360px,100vw,500px)] min-w-0 overflow-hidden rounded-[18px] bg-[#e8e4de] 700:aspect-[16/10.5] 700:h-auto 700:rounded-[22px] 1080:aspect-auto 1080:h-auto 1080:min-h-[clamp(440px,calc(66*var(--svh)),680px)]"
            >
              {poster && (
                <Image
                  src={poster.src}
                  width={poster.width}
                  height={poster.height}
                  alt={poster.alt}
                  sizes="(min-width: 1840px) 1150px, (min-width: 1080px) 64vw, 100vw"
                  className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
                />
              )}
              {mounted && (
                <iframe
                  ref={frame}
                  src="/planner/index.html?embed=1"
                  title="The 3D planner"
                  loading="lazy"
                  tabIndex={-1}
                  aria-hidden="true"
                  onLoad={init}
                  className={`pointer-events-none absolute inset-0 h-full w-full border-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
                />
              )}

              {/* where it's turned (over the frame, so the page's scroll stays the page's) */}
              <div
                role={turnable ? "group" : undefined}
                aria-roledescription={turnable ? "3D view" : undefined}
                aria-label={turnable ? "The kitchen in 3D. The arrow keys turn it." : undefined}
                tabIndex={turnable ? 0 : -1}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onKeyDown={onKey}
                className={`absolute inset-0 touch-pan-y rounded-[inherit] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60 ${
                  turnable ? "cursor-grab active:cursor-grabbing" : ""
                }`}
              />

              {/* Plan · Walls · 3D */}
              <div
                role="group"
                aria-label="View"
                className={`absolute left-3 top-3 flex rounded-full bg-[#100c09]/88 p-1 shadow-[0_8px_24px_-10px_rgb(0_0_0/0.5)] transition-opacity duration-300 550:left-4 550:top-4 ${
                  ready ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {VIEWS.map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    disabled={!ready}
                    onClick={() => showView(v)}
                    className={`h-9 rounded-full px-4 font-display text-[13.5px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                      view === v ? "bg-cream text-ink" : "text-cream/75 hover:text-cream"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* how to turn it */}
              {turnable && phase === "done" && (
                <p className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-2 text-[13.5px] font-medium text-ink/80 backdrop-blur-sm 550:bottom-4 550:left-4">
                  <TurnIcon />
                  <span className="pointer-coarse:hidden">Drag to turn it</span>
                  <span className="hidden pointer-coarse:inline">Swipe sideways to turn it</span>
                </p>
              )}

              {/* wall by wall */}
              {view === "front" && walls.length > 1 && (
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#100c09]/88 p-1 text-cream shadow-[0_8px_24px_-10px_rgb(0_0_0/0.5)] 550:bottom-4">
                  <button
                    type="button"
                    aria-label="Previous wall"
                    onClick={() => stepWall(-1)}
                    className="grid h-9 w-9 place-items-center rounded-full text-cream/80 hover:bg-cream/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                  >
                    <HiChevronLeft className="h-4 w-4" />
                  </button>
                  <span aria-live="polite" className="pointer-events-none min-w-[7.5em] text-center font-display text-[13.5px] font-semibold">
                    {wallName}
                  </span>
                  <button
                    type="button"
                    aria-label="Next wall"
                    onClick={() => stepWall(1)}
                    className="grid h-9 w-9 place-items-center rounded-full text-cream/80 hover:bg-cream/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                  >
                    <HiChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* the estimate, what changes it, and the way to one's own */}
            <div className="flex min-w-0 flex-col gap-8 1080:justify-between 1080:gap-6">
              <div>
                <p className="pointer-events-none font-display text-[13px] font-semibold text-cream/55">Estimate for this kitchen</p>
                <p
                  aria-live={phase === "play" ? "off" : "polite"}
                  className="pointer-events-none mt-1.5 whitespace-nowrap font-display text-[clamp(30px,8.6vw,44px)] font-semibold leading-tight tracking-[-0.02em] tabular-nums 700:text-[44px] 1080:text-[clamp(30px,2.75vw,46px)]"
                >
                  {figure}
                </p>
                <p className="pointer-events-none mt-2 max-w-[30em] text-pretty text-[15px] leading-relaxed text-cream/60">
                  {count} cabinets, made in our shop, delivered and installed. Countertops and appliances aren&apos;t in it.
                </p>
              </div>

              <div className="grid gap-5 border-t border-cream/12 pt-6 700:grid-cols-[repeat(2,minmax(0,auto))] 700:justify-start 700:gap-x-12 1080:grid-cols-[minmax(0,1fr)] 1080:gap-x-0 1080:short:gap-4 1080:short:pt-5">
                <Choices label="Door style" options={STYLES.map(([value, label]) => ({ value, label }))} value={pick.style} onPick={(v) => choose("style", v)} icons />
                <Choices label="Cabinet boxes" options={choices.box} value={pick.box} onPick={(v) => choose("box", v)} swatches />
                <Choices
                  label="Doors and drawer fronts"
                  options={choices.doors}
                  value={pick.doors}
                  onPick={(v) => choose("doors", v)}
                  swatches
                  className="700:col-span-2 1080:col-span-1"
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <PillButton href="/design" data-name="3D planner">
                  Draw your own room
                </PillButton>
                <p className="pointer-events-none text-[14.5px] text-cream/55 1080:short:hidden">Free, on a computer or a phone.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// a row of choices: the name above, the options as pills
function Choices({ label, options, value, onPick, swatches = false, icons = false, className = "" }) {
  return (
    <div role="group" aria-label={label} className={className}>
      <p className="pointer-events-none font-display text-[13px] font-semibold text-cream/55">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(o.value)}
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[14px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 ${
                on ? "border-cream bg-cream text-ink" : "border-cream/18 text-cream/80 hover:border-cream/45 hover:text-cream"
              }`}
            >
              {swatches && SWATCH[o.value] && (
                <span aria-hidden="true" className="pointer-events-none h-3.5 w-3.5 rounded-full ring-1 ring-black/15" style={{ background: SWATCH[o.value] }} />
              )}
              {icons && <StyleIcon kind={o.value} />}
              <span className="pointer-events-none">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// the planner's own two door styles: a bar pull, or the channel under the top
function StyleIcon({ kind }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none h-[18px] w-[18px]">
      <rect x="5" y="3" width="14" height="18" rx="1" fill="none" stroke="currentColor" strokeWidth="1.7" />
      {kind === "gola" ? <path d="M5 7.5h14" stroke="currentColor" strokeWidth="2.6" /> : <path d="M15.5 9v6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}

function TurnIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path d="M4 12c0-2.2 3.6-4 8-4s8 1.8 8 4-3.6 4-8 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M10.5 13.5 13 16l-2.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
