"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import { PiArrowClockwise, PiArrowCounterClockwise } from "react-icons/pi";
import Eyebrow from "@/components/UI/Eyebrow";
import PillButton from "@/components/UI/PillButton";
import { EDGE, TITLE, WRAP } from "@/components/UI/wrap";

// The 3D planner on the homepage, live (12-12; the user, point 2: the
// screenshots were "nothing special… think of very creative ideas", maybe
// seeing "how that would work"). Not a picture of the planner: the planner
// itself, in a frame (/planner/index.html?embed=1, its storage in memory so
// the visitor's own room at /design is never touched; its own buttons
// hidden, ours here drive it through its bridge's `embed`).
// As it comes into view it builds a kitchen the way a customer would: seen
// from above like a plan, the cabinets go in one by one along the walls
// while the estimate follows each one, and the camera comes down into the
// 3D room (a few seconds, once). Then it's theirs: turn it (a drag, a swipe
// sideways, the arrow keys, the turn buttons), see it as the plan or wall
// by wall, switch the doors' finish, the door style and the boxes, and the
// estimate moves with them. Every figure is the planner's own estimate for
// that kitchen, worked out on the server with the prices saved at
// /admin/prices (page.js): after each cabinet, and for each style and
// material. A drag turns it as his 3D does (his orbit, his rates); on a
// touch screen a swipe that starts sideways turns it and one that starts up
// or down scrolls the page; two fingers, or a pinch on a trackpad, bring it
// nearer.
// 12-18 (the user, with a 3D section from another site: "redesign and take
// inspiration from that screenshot… decrease the description… do it like
// theirs… give the background a color. Like the one in the footer… Draw my
// room in 3D… float bottom center and as you scroll in that section its
// there until the end of the section"): on the footer's night now, the
// heading centred over the room with one line under it, the doors' finishes
// and the two door styles as chips under that (the ways the kitchen can
// look), the room large in the middle, drawn on the night itself (the
// planner's colors are the section's: planner-site.css), "Drag to rotate"
// with two turn buttons at its foot on the left and the estimate on the
// right (the boxes there too: they change the price, not the look), and
// "Draw my room in 3D" floating at the foot of the window from the moment
// the room comes into view to the section's end, where it comes to rest
// under the room. After the build the room turns a little each way by
// itself while the dot of "Drag to rotate" slides along its arc (twice),
// then waits for them.
// Reduce Motion: the finished kitchen, no build, no turning by itself.
// Without script: a still of it (`poster`) and the estimate.

const PLAY = { first: 350, per: 120, tilt: 3800 }; // ms
const FROM = { yaw: 0, pitch: 1.45 }; // straight down, wall A at the top, as the plan
const TO = { yaw: -0.55, pitch: 0.62 }; // where the planner's 3D opens
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
// the turn after the build: twice back and forth, the room turned as a drag
// of CUE.px each way would turn it (back where it was at the end)
const CUE = { wait: 450, ms: 4600, px: 46 };
// a turn button: an eighth of a turn (his 0.008 rad a px), in TURN.ms
const TURN = { px: Math.PI / 4 / 0.008, ms: 560 };
// the little arc beside "Drag to rotate": the front of a turntable seen from
// above it, its dot from -deg to +deg
const ARC = { r: 19, ry: 6, deg: 72 };
const lerp = (a, b, t) => a + (b - a) * t;

// where the room is drawn in the frame: clear of the views' switch above it
// and, from 900px, of the turn buttons and the estimate at its foot (under
// it on a phone). Once it's built, the 3D room may come down between them
// (`roomy`, 0 to 1): its lowest point is its front corner, in the middle,
// and its sides rise from there, clear of the corners; the plan and the
// walls are rectangles, and while it builds it's seen from above, so they
// keep clear of them.
function padsFor(top, foot, roomy = 0) {
  const w = window.innerWidth >= 900;
  const t = (top?.offsetHeight ?? 0) + (w ? 22 : 14);
  const b = w ? lerp((foot?.offsetHeight ?? 0) + 14, 48, roomy) : 8;
  return { l: w ? 24 : 6, r: w ? 24 : 6, t, b };
}

const VIEWS = [
  ["top", "Plan"],
  ["front", "Walls"],
  ["3d", "3D"],
];
const STYLES = [
  { value: "regular", label: "With pulls" },
  { value: "gola", label: "Handleless" },
];
// the doors' and boxes' look, as the chips' swatches (ids from the price
// list; one added at /admin/prices gets a plain gray one)
const SWATCH = {
  painted: "#f4f0e8",
  oak: "linear-gradient(135deg, #e0c79c, #c9a56f 55%, #d9bb8b)",
  walnut: "linear-gradient(135deg, #8a6443, #694530 55%, #7e5a3b)",
  melamine: "#ecebe8",
  plywood: "linear-gradient(135deg, #e6d2aa, #d2b281 55%, #e1c89d)",
};

export default function PlannerLive({ demo, poster }) {
  const { room, choices, table, steps, start, count } = demo;
  const section = useRef(null);
  const stage = useRef(null);
  const topBar = useRef(null);
  const footBar = useRef(null);
  const frame = useRef(null);
  const bridge = useRef(null);
  const raf = useRef(0);
  const spin = useRef(0);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  // wait (not built yet), play (building), done
  const [phase, setPhase] = useState("wait");
  const [built, setBuilt] = useState(steps.length);
  const [view, setView] = useState("3d");
  const [walls, setWalls] = useState([]);
  const [wall, setWall] = useState(-1);
  const [pick, setPick] = useState(start);
  // the turn after the build: off, play, rest (still, until they turn it)
  const [cue, setCue] = useState("off");
  const turned = useRef(false);
  const viewNow = useRef("3d");
  const dot = useRef(null);

  useEffect(() => setMounted(true), []);

  const embed = () => bridge.current?.embed;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const roomy = useRef(0);
  const pads = () => padsFor(topBar.current, footBar.current, viewNow.current === "3d" ? roomy.current : 0);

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
      b.embed.frame(pads());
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

  // the stage or its bars change size (the window, a wall's switch coming
  // in, the estimate's line wrapping): fitted again
  useEffect(() => {
    if (!mounted) return;
    let f = 0;
    const send = () => {
      cancelAnimationFrame(f);
      f = requestAnimationFrame(() => embed()?.frame(pads()));
    };
    send();
    const ro = new ResizeObserver(send);
    [stage.current, topBar.current, footBar.current].forEach((el) => el && ro.observe(el));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(f);
    };
  }, [mounted, ready]);

  // the build: once, when the room is well in view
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
    io.observe(stage.current);
    return () => io.disconnect();
  }, [ready, phase, finish]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      cancelAnimationFrame(spin.current);
    },
    [],
  );

  // once built, the 3D room comes down between the foot's two ends (a
  // moment, eased; at once with Reduce Motion)
  useEffect(() => {
    if (phase !== "done" || roomy.current) return;
    let f = 0;
    let t0 = 0;
    const tick = (now) => {
      t0 ||= now;
      const u = reduced() ? 1 : Math.min(1, (now - t0) / 700);
      roomy.current = smooth(u) || 0.0001;
      embed()?.frame(pads());
      if (u < 1) f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [phase]);

  // the turn after the build (unless they've turned it already)
  const dismiss = () => {
    turned.current = true;
    setCue((c) => (c === "play" ? "rest" : c));
  };
  useEffect(() => {
    if (phase !== "done" || cue !== "off" || turned.current) return;
    if (reduced()) {
      setCue("rest");
      return;
    }
    const t = setTimeout(() => !turned.current && setCue("play"), CUE.wait);
    return () => clearTimeout(t);
  }, [phase, cue]);
  useEffect(() => {
    if (cue !== "play") return;
    let f = 0;
    let t0 = 0;
    let prev = 0;
    const el = dot.current;
    const tick = (now) => {
      t0 ||= now;
      const u = Math.min(1, (now - t0) / CUE.ms);
      const p = Math.sin(4 * Math.PI * smooth(u));
      placeDot(el, p);
      push((p - prev) * CUE.px, 0);
      prev = p;
      if (u < 1) f = requestAnimationFrame(tick);
      else setCue("rest");
    };
    f = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(f);
      // stopped half way (they took over): the dot back in the middle
      placeDot(el, 0);
    };
    // push only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cue]);

  // anything they press during the build ends it first
  const act = (fn) => () => {
    if (!embed()) return;
    if (phase === "play") finish();
    fn(embed());
  };

  const showView = (v) =>
    act((e) => {
      dismiss();
      // 3D again: back to where it opened
      if (v === "3d" && view === "3d") {
        e.settle();
        return;
      }
      viewNow.current = v;
      e.view(v);
      e.frame(pads());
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
  // a turn button: an eighth of a turn, eased
  const rotate = (dir) =>
    act(() => {
      dismiss();
      cancelAnimationFrame(spin.current);
      const t0 = performance.now();
      let done = 0;
      const tick = (now) => {
        const u = Math.min(1, (now - t0) / (reduced() ? 1 : TURN.ms));
        const want = dir * TURN.px * smooth(u);
        push(want - done, 0);
        done = want;
        if (u < 1) spin.current = requestAnimationFrame(tick);
      };
      spin.current = requestAnimationFrame(tick);
    })();

  // turning it, as his 3D turns: a drag (both ways; on a touch screen one
  // that starts sideways, up and down scrolling the page), two fingers or a
  // trackpad's pinch to come nearer, the arrow keys; drawn once a frame
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const pending = useRef({ x: 0, y: 0, z: 1, f: 0 });
  const push = (dx, dy, z = 1) => {
    const p = pending.current;
    p.x += dx;
    p.y += dy;
    p.z *= z;
    if (p.f) return;
    p.f = requestAnimationFrame(() => {
      const e = embed();
      const q = pending.current;
      if (q.x || q.y) e?.turn(q.x, q.y);
      if (q.z !== 1) e?.zoom(q.z);
      pending.current = { x: 0, y: 0, z: 1, f: 0 };
    });
  };
  const turnable = ready && view === "3d";
  const spread = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y) || 1;
  };
  const onDown = (ev) => {
    if (!turnable || ev.button > 0) return;
    dismiss();
    cancelAnimationFrame(spin.current);
    if (phase === "play") finish();
    pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    gesture.current = pointers.current.size === 2 ? { pinch: spread() } : { x: ev.clientX, y: ev.clientY, moved: false };
  };
  const onMove = (ev) => {
    const at = pointers.current.get(ev.pointerId);
    const g = gesture.current;
    if (!at || !g) return;
    at.x = ev.clientX;
    at.y = ev.clientY;
    if (g.pinch) {
      if (pointers.current.size < 2) return;
      const d = spread();
      push(0, 0, g.pinch / d);
      g.pinch = d;
      return;
    }
    // his: nothing until it has moved 6px, then every pixel counts
    if (!g.moved && Math.hypot(ev.clientX - g.x, ev.clientY - g.y) < 6) return;
    g.moved = true;
    push(ev.clientX - g.x, ev.clientY - g.y);
    g.x = ev.clientX;
    g.y = ev.clientY;
  };
  const onUp = (ev) => {
    pointers.current.delete(ev.pointerId);
    if (!pointers.current.size) gesture.current = null;
    else if (gesture.current?.pinch) {
      const [rest] = [...pointers.current.values()];
      gesture.current = { x: rest.x, y: rest.y, moved: true };
    }
  };
  const onKey = (ev) => {
    if (!turnable) return;
    const k = { ArrowLeft: [-28, 0], ArrowRight: [28, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[ev.key];
    const z = { "+": 0.88, "=": 0.88, "-": 1.14 }[ev.key];
    if (!k && !z) return;
    ev.preventDefault();
    dismiss();
    if (phase === "play") finish();
    if (k) push(k[0], k[1]);
    else push(0, 0, z);
  };
  // a pinch on a trackpad comes as the wheel with Ctrl: nearer or farther
  // (the wheel itself still scrolls the page)
  const pinchable = useRef(null);
  pinchable.current = turnable ? push : null;
  useEffect(() => {
    const el = stage.current;
    const onWheel = (ev) => {
      if (!ev.ctrlKey || !pinchable.current) return;
      ev.preventDefault();
      turned.current = true;
      setCue((c) => (c === "play" ? "rest" : c));
      pinchable.current(0, 0, Math.exp(ev.deltaY * 0.01));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // the estimate shown: after each cabinet while it builds, then for what's picked
  const now = phase === "done" || !ready ? table[`${pick.style} ${pick.box} ${pick.doors}`] : null;
  const figure = now ? now.text : built > 0 ? steps[built - 1] : "$0";
  const wallName = walls.find((w) => w.i === wall)?.name ?? "";
  const glass = "rounded-full border border-white/12 bg-white/[0.06] backdrop-blur-md";

  return (
    <section ref={section} className="relative isolate overflow-x-clip bg-[#100c09] text-cream" aria-labelledby="planner-title">
      <div className={`${EDGE} pb-20 pt-24 700:pb-24 700:pt-28`}>
        <div className={WRAP}>
          {/* the heading, centred over the room, one line under it */}
          <div className="flex flex-col items-center text-center">
            <Eyebrow dark center>
              3D planner
            </Eyebrow>
            <h2 id="planner-title" className={`pointer-events-none mt-4 max-w-[14em] text-cream ${TITLE}`}>
              See it before we build it
            </h2>
            <p className="pointer-events-none mt-4 max-w-[34em] text-balance text-[17px] leading-relaxed text-cream/65 700:text-[18px]">
              Turn this kitchen, try other doors, and watch the estimate follow.
            </p>
          </div>

          {/* the ways it can look: the doors' finish, the door style (one
              row sliding sideways on a phone, its ends fading) */}
          <div className="-mx-4 mt-8 flex items-center gap-2 overflow-x-auto px-4 pb-1 [mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-16px),transparent)] [scrollbar-width:none] 700:mx-0 700:mt-10 700:flex-wrap 700:justify-center 700:gap-x-3 700:gap-y-2.5 700:overflow-visible 700:px-0 700:pb-0 700:[mask-image:none]">
            <div role="group" aria-label="Doors" className="flex shrink-0 gap-2 700:shrink 700:flex-wrap 700:justify-center">
              {choices.doors.map((o) => (
                <Chip key={o.value} on={pick.doors === o.value} onClick={() => choose("doors", o.value)}>
                  <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.18)]" style={{ background: SWATCH[o.value] ?? "#d9d6d1" }} />
                  {o.label}
                </Chip>
              ))}
            </div>
            <span aria-hidden="true" className="mx-1 hidden h-6 w-px shrink-0 bg-white/15 1080:block" />
            <div role="group" aria-label="Door style" className="flex shrink-0 justify-center gap-2">
              {STYLES.map((o) => (
                <Chip key={o.value} on={pick.style === o.value} onClick={() => choose("style", o.value)}>
                  <StyleIcon kind={o.value} />
                  {o.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        {/* the room, and from here to the section's end the button floating
            at the window's foot (sticky in this box) */}
        <div className={`${WRAP} mt-6 700:mt-8`}>
          <div className="relative">
            <div
              ref={stage}
              className="relative -mx-4 h-[clamp(340px,100vw,470px)] 550:h-[clamp(420px,84vw,560px)] 700:-mx-6 900:h-[clamp(520px,calc(100*var(--svh)-200px),720px)] 1080:mx-0"
            >
              {poster && (
                <Image
                  src={poster.src}
                  width={poster.width}
                  height={poster.height}
                  alt={poster.alt}
                  sizes="(min-width: 1080px) 1000px, 100vw"
                  className={`pointer-events-none absolute inset-x-1.5 bottom-2 top-[68px] h-[calc(100%-76px)] w-[calc(100%-12px)] object-contain 900:inset-x-6 900:bottom-[124px] 900:top-[72px] 900:h-[calc(100%-196px)] 900:w-[calc(100%-48px)] transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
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
              {/* its edges into the night (the plan's grid would end in a line) */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_48px_30px_#100c09]" />
              {/* where it's turned (over the frame, so the page's scroll stays the page's) */}
              <div
                role={turnable ? "group" : undefined}
                aria-roledescription={turnable ? "3D view" : undefined}
                aria-label={turnable ? "The kitchen in 3D. The arrow keys turn it, plus and minus bring it nearer or farther." : undefined}
                tabIndex={turnable ? 0 : -1}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onKeyDown={onKey}
                className={`absolute inset-0 touch-pan-y rounded-[18px] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60 ${
                  turnable ? "cursor-grab active:cursor-grabbing" : ""
                }`}
              />

              {/* Plan · Walls · 3D, and in Walls the wall shown */}
              <div
                ref={topBar}
                className={`pointer-events-none absolute inset-x-3 top-2 flex flex-wrap items-center gap-2 transition-opacity duration-300 700:inset-x-5 1080:inset-x-0 ${
                  ready ? "opacity-100" : "opacity-0"
                }`}
              >
                <div role="group" aria-label="View" className={`pointer-events-auto flex p-1 ${glass}`}>
                  {VIEWS.map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={view === v}
                      disabled={!ready}
                      onClick={() => showView(v)}
                      className={`h-9 rounded-full px-4 font-display text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                        view === v ? "bg-cream text-ink" : "text-cream/70 hover:text-cream"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {view === "front" && walls.length > 1 && (
                  <div className={`pointer-events-auto flex items-center gap-0.5 p-1 ${glass}`}>
                    <button type="button" aria-label="Previous wall" onClick={() => stepWall(-1)} className={ROUND_SM}>
                      <HiChevronLeft className="h-4 w-4" />
                    </button>
                    <span aria-live="polite" className="pointer-events-none min-w-[6.5em] text-center font-display text-[13px] font-semibold">
                      {wallName}
                    </span>
                    <button type="button" aria-label="Next wall" onClick={() => stepWall(1)} className={ROUND_SM}>
                      <HiChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* its foot: how to turn it at the left, the estimate at the right
                (over the room's foot from 900px, under it before) */}
            <div
              ref={footBar}
              className="pointer-events-none relative mt-5 flex flex-col gap-5 550:flex-row 550:items-end 550:justify-between 900:absolute 900:inset-x-0 900:bottom-0 900:mt-0 900:px-5 900:pb-4 1080:px-0 1080:pb-2"
            >
              <div className={`flex items-center gap-3.5 transition-opacity duration-300 ${turnable ? "opacity-100" : "opacity-40"}`}>
                <div className="flex gap-1.5">
                  <button type="button" aria-label="Turn it left" disabled={!turnable} onClick={() => rotate(-1)} className={ROUND}>
                    <PiArrowCounterClockwise className="h-[18px] w-[18px]" />
                  </button>
                  <button type="button" aria-label="Turn it right" disabled={!turnable} onClick={() => rotate(1)} className={ROUND}>
                    <PiArrowClockwise className="h-[18px] w-[18px]" />
                  </button>
                </div>
                <div aria-hidden="true" className="flex items-center gap-2.5">
                  <TurnArc dot={dot} />
                  <p className="font-display text-[13px] font-semibold text-cream/75">
                    <span className="pointer-coarse:hidden">Drag to rotate</span>
                    <span className="hidden pointer-coarse:inline">Swipe to rotate</span>
                  </p>
                </div>
              </div>

              <div className="550:text-right">
                <p className="font-display text-[11.5px] font-semibold uppercase tracking-[0.2em] text-oak">Estimate for this kitchen</p>
                <p
                  aria-live={phase === "play" ? "off" : "polite"}
                  className="mt-1.5 whitespace-nowrap font-display text-[30px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-cream 1440:text-[34px]"
                >
                  {figure}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 550:justify-end">
                  <p className="text-[13.5px] text-cream/55">
                    {count} cabinets, built and installed. Boxes in
                  </p>
                  <div role="group" aria-label="Boxes" className={`pointer-events-auto flex p-0.5 ${glass}`}>
                    {choices.box.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        aria-pressed={pick.box === o.value}
                        onClick={() => choose("box", o.value)}
                        className={`h-7 rounded-full px-3 font-display text-[12px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
                          pick.box === o.value ? "bg-cream text-ink" : "text-cream/65 hover:text-cream"
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* the way in: at the window's foot while the room is in view,
              resting under it at the section's end */}
          <div className="pointer-events-none sticky bottom-4 z-30 mt-10 flex justify-center 700:bottom-6 700:mt-12">
            <PillButton
              look="oak"
              shine
              href="/design"
              data-name="3D planner"
              className="pointer-events-auto shadow-[0_18px_44px_-12px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.06)]"
            >
              Draw my room in 3D
            </PillButton>
          </div>
        </div>
      </div>
    </section>
  );
}

const ROUND =
  "pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-cream/85 transition-colors duration-200 hover:border-cream/50 hover:bg-white/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak disabled:pointer-events-none";
const ROUND_SM =
  "grid h-8 w-8 place-items-center rounded-full text-cream/70 transition-colors hover:bg-white/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak";

// a choice over the room: its swatch or drawing, and its name
function Chip({ on, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border pl-3 pr-4 font-display text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
        on ? "border-cream bg-cream text-ink" : "border-white/15 text-cream/75 hover:border-cream/45 hover:text-cream"
      }`}
    >
      {children}
    </button>
  );
}

// the planner's own two door styles: a bar pull, or the channel under the top
function StyleIcon({ kind }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none h-4 w-4 shrink-0">
      <rect x="5" y="3" width="14" height="18" rx="1" fill="none" stroke="currentColor" strokeWidth="1.7" />
      {kind === "gola" ? <path d="M5 7.5h14" stroke="currentColor" strokeWidth="2.6" /> : <path d="M15.5 9v6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}

// a point on the little arc, p from -1 (its left end) to 1 (its right)
const onArc = (p) => {
  const a = (p * ARC.deg * Math.PI) / 180;
  return [ARC.r * Math.sin(a), ARC.ry * Math.cos(a)];
};
// an arrowhead at an end of the arc, pointing on along it
const head = (side) => {
  const a = (side * ARC.deg * Math.PI) / 180;
  const [x, y] = onArc(side);
  const tx = side * ARC.r * Math.cos(a);
  const ty = -side * ARC.ry * Math.sin(a);
  const n = Math.hypot(tx, ty);
  const [ux, uy] = [tx / n, ty / n];
  const w = 3.6;
  return `M${x - ux * w - uy * w * 0.8} ${y - uy * w + ux * w * 0.8}L${x} ${y}L${x - ux * w + uy * w * 0.8} ${y - uy * w - ux * w * 0.8}`;
};
const ARC_PATH = (() => {
  const [x0, y0] = onArc(-1);
  const [x1, y1] = onArc(1);
  return `M${x0} ${y0}A${ARC.r} ${ARC.ry} 0 0 0 ${x1} ${y1}`;
})();
function placeDot(el, p) {
  if (!el) return;
  const [x, y] = onArc(p);
  el.style.translate = `${x}px ${y}px`;
}

// the arc the dot slides along while the room turns by itself
function TurnArc({ dot }) {
  const pad = 6;
  const w = ARC.r * 2 + pad * 2;
  const h = ARC.ry + pad * 2;
  return (
    <div className="relative" style={{ width: w, height: h }}>
      <svg viewBox={`${-w / 2} ${-pad} ${w} ${h}`} width={w} height={h} className="absolute inset-0 overflow-visible">
        <g fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={ARC_PATH} />
          <path d={head(-1)} />
          <path d={head(1)} />
        </g>
      </svg>
      <span
        ref={(el) => {
          dot.current = el;
          placeDot(el, 0);
        }}
        className="absolute left-1/2 top-0 -ml-[5px] h-[10px] w-[10px] rounded-full bg-oak shadow-[0_0_0_4px_rgb(203_165_113/0.25)]"
        style={{ marginTop: pad - 5 }}
      />
    </div>
  );
}
