"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import Eyebrow from "@/components/UI/Eyebrow";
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
// Its title doesn't name a room (12-13, the user: "we dont just do kitchens…
// the example can be about kitchen"): "Design your cabinets in 3D".
// 12-13 (the user): "the 3d section the whole background and the infos…
// so they dont overlap", and turning it "like in the 3d platform". The
// frame is the whole section now, on the stone (the planner's own colors
// are set to it, planner-site.css): the words and the choices take a
// column at the left from 1080px (the top and the foot under it), and the
// planner fits every view into the rest (`area`, its edges sent through
// embed.frame). A drag turns it as his 3D does (both ways, about the same
// point, at his rates; the room used to be fitted again at each step); on a
// touch screen a swipe that starts sideways turns it and one that starts
// up or down scrolls the page; two fingers, or a pinch on a trackpad, bring
// it nearer. Anywhere on the section but the words' buttons turns it.
// Later the same day (the user): the room smaller and the words' column
// wider (440px from 1080 to 580 from 1600), so the title takes two rows;
// Plan · Walls · 3D and how to turn it in the middle of the room, above and
// under it, the room fitted between them (`inset`); "Draw my room in 3D"
// under the words, shining, where it reads as the section's button (it was
// at the foot, under the choices, and looked like one of them). The fade
// before the words is laid over the frame, not a mask on it: with the mask,
// Chrome on the user's computer left bands of the room unpainted while it
// moved.
// 12-13, third review (the user: instead of the "Drag to turn it" pill
// "something more obvious… after the build… a line goes back and fourth and
// like a text appears transparent", and the estimate "give it background…
// next to the 3d thing"): once it's built, a dot slides back and forth along
// an arc over the room's floor and the room turns with it, as a drag would
// turn it, under "Drag to turn it" in large faint letters; twice, then the
// dot rests in the middle and the words stay until they turn it themselves
// or pick another view. The estimate is a card under the room, the room
// fitted above it (`inset`, measured), the choices alone in the column.
// Later the same day (the user: the choices "not fitting where it currently
// is… find the right place for it"): they're in the card too, as swatches
// beside the estimate they change (door style, boxes, doors; the name of
// the one picked under them, of the one pointed at while it's pointed at),
// so the words' column holds only the words, in the middle of its height.
// Reduce Motion: the finished kitchen, no build, the cue still. Without
// script: a still of it (`poster`) and the estimate.

const PLAY = { first: 350, per: 120, tilt: 3800 }; // ms
const FROM = { yaw: 0, pitch: 1.45 }; // straight down, wall A at the top, as the plan
const TO = { yaw: -0.55, pitch: 0.62 }; // where the planner's 3D opens
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
// the cue after the build: twice back and forth, the room turned as a drag of
// CUE.px each way would turn it (back where it was at the end)
const CUE = { wait: 450, ms: 4600, px: 46 };
// its arc: the front of an ellipse, the dot along it from -deg to +deg
const ARC = { r: 96, ry: 15, deg: 66 };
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
// the doors' and boxes' look, as their swatches (ids from the price list;
// one added at /admin/prices gets a plain gray one)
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
  const area = useRef(null);
  const frame = useRef(null);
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
  const card = useRef(null);
  const [cardH, setCardH] = useState(0);
  // the cue: off, play, rest (still, until they turn it), gone
  const [cue, setCue] = useState("off");
  const turned = useRef(false);
  const dot = useRef(null);

  useEffect(() => setMounted(true), []);

  const embed = () => bridge.current?.embed;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // where the drawing goes: the area's edges, from the section's
  const pads = () => {
    const s = section.current?.getBoundingClientRect();
    const a = area.current?.getBoundingClientRect();
    if (!s || !a) return { l: 0, t: 0, r: 0, b: 0 };
    return { l: a.left - s.left, t: a.top - s.top, r: s.right - a.right, b: s.bottom - a.bottom };
  };
  // the room inside it: clear of the views' switch above it and the estimate
  // under it (and in Walls the wall's switch over the estimate), a little in
  // from its sides
  const viewNow = useRef("3d");
  const inset = (p) => {
    const wide = window.innerWidth >= 1080;
    const under = (card.current?.offsetHeight ?? 0) + (wide ? 22 : 16) + (viewNow.current === "front" ? 56 : 0);
    return { l: p.l + (wide ? 28 : 8), r: p.r + (wide ? 28 : 8), t: p.t + (wide ? 68 : 60), b: p.b + under };
  };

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
      b.embed.frame(inset(pads()));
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

  // the area moves or changes size (the window, the words wrapping): fitted
  // again, and the frame fades out before the words, so a room turned or
  // brought nearer never lies over them (at the left from 1080, above and
  // under it before): the section's stone laid over it
  const [fade, setFade] = useState(null);
  useEffect(() => {
    if (!mounted) return;
    let f = 0;
    const send = () => {
      cancelAnimationFrame(f);
      f = requestAnimationFrame(() => {
        const p = pads();
        setFade(
          p.l > 160
            ? `linear-gradient(to right, var(--color-stone) ${Math.round(p.l - 72)}px, transparent ${Math.round(p.l - 12)}px)`
            : `linear-gradient(to bottom, var(--color-stone) ${Math.round(p.t - 52)}px, transparent ${Math.round(p.t + 4)}px, transparent calc(100% - ${Math.round(p.b + 4)}px), var(--color-stone) calc(100% - ${Math.round(p.b - 52)}px))`,
        );
        setCardH(card.current?.offsetHeight ?? 0);
        embed()?.frame(inset(p));
      });
    };
    send();
    const ro = new ResizeObserver(send);
    ro.observe(section.current);
    ro.observe(area.current);
    if (card.current) ro.observe(card.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(f);
    };
  }, [mounted, ready]);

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
    io.observe(area.current);
    return () => io.disconnect();
  }, [ready, phase, finish]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // the cue, once it's built (unless they've turned it already)
  const dismiss = () => {
    turned.current = true;
    setCue((c) => (c === "off" ? c : "gone"));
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
    const tick = (now) => {
      t0 ||= now;
      const u = Math.min(1, (now - t0) / CUE.ms);
      const p = Math.sin(4 * Math.PI * smooth(u));
      placeDot(dot.current, p);
      push((p - prev) * CUE.px, 0);
      prev = p;
      if (u < 1) f = requestAnimationFrame(tick);
      else setCue("rest");
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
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
      const was = viewNow.current;
      viewNow.current = v;
      e.view(v);
      if (v === "front" || was === "front") e.frame(inset(pads()));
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
    const el = section.current;
    const onWheel = (ev) => {
      if (!ev.ctrlKey || !pinchable.current) return;
      ev.preventDefault();
      turned.current = true;
      setCue((c) => (c === "off" ? c : "gone"));
      pinchable.current(0, 0, Math.exp(ev.deltaY * 0.01));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // the estimate shown: after each cabinet while it builds, then for what's picked
  const now = phase === "done" || !ready ? table[`${pick.style} ${pick.box} ${pick.doors}`] : null;
  const figure = now ? now.text : built > 0 ? steps[built - 1] : "$0";
  const wallName = walls.find((w) => w.i === wall)?.name ?? "";
  const pill = (on) =>
    `h-9 rounded-full px-4 font-display text-[13.5px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak ${
      on ? "bg-bark text-cream" : "text-ink/70 hover:text-ink"
    }`;

  return (
    <section ref={section} className="relative isolate overflow-hidden bg-stone text-ink" aria-labelledby="planner-title">
      {/* the planner: the whole section */}
      <div className="absolute inset-0">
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
        {fade && <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: fade }} />}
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
          className={`absolute inset-0 touch-pan-y outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60 ${
            turnable ? "cursor-grab active:cursor-grabbing" : ""
          }`}
        />
      </div>

      <div
        className={`pointer-events-none relative ${EDGE} ${SECTION} [&_a]:pointer-events-auto [&_button]:pointer-events-auto`}
      >
        <div
          className={`${WRAP} grid grid-cols-[minmax(0,1fr)] [grid-template-areas:'intro'_'area'] 1080:grid-cols-[minmax(0,380px)_minmax(0,1fr)] 1080:gap-x-12 1080:[grid-template-areas:'intro_area'] 1280:grid-cols-[minmax(0,400px)_minmax(0,1fr)] 1440:grid-cols-[minmax(0,420px)_minmax(0,1fr)] 1440:gap-x-16 1600:grid-cols-[minmax(0,460px)_minmax(0,1fr)]`}
        >
          <div className="[grid-area:intro] 1080:self-center">
            <Eyebrow>3D planner</Eyebrow>
            <h2
              id="planner-title"
              className="pointer-events-none mt-4 max-w-[13em] text-balance font-display text-[31px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[42px] 1080:text-[40px] 1440:text-[48px]"
            >
              Design your cabinets in 3D
            </h2>
            <p className="pointer-events-none mt-5 max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px]">
              Lay out any room, from a kitchen to a closet, and see it in 3D with its estimate. Try it on this kitchen: turn it, change its doors and wood.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 1080:short:mt-6">
              <PillButton look="bark" shine href="/design" data-name="3D planner">
                Draw my room in 3D
              </PillButton>
              <p className="pointer-events-none text-[14.5px] text-muted">Free, on a computer or a phone.</p>
            </div>
          </div>

          {/* the planner's part of the section; in its middle a box about
              the room's shape (`area`: the switch above the room, the
              estimate under it), so they stay by the room however tall the
              words beside it make the section (max-height, not 100cqh: with
              its height from min-height alone Chrome takes 100cqh as 0) */}
          <div className="relative -mx-4 my-8 h-[clamp(560px,152vw,680px)] [container-type:size] [grid-area:area] 550:h-[clamp(600px,108vw,720px)] 700:-mx-6 700:my-10 700:h-[clamp(580px,86vw,760px)] 1080:mx-0 1080:my-0 1080:h-auto 1080:min-h-[clamp(640px,calc(100*var(--svh)-160px),760px)]">
            <div ref={area} className="absolute inset-y-0 left-1/2 my-auto h-full max-h-full 1080:h-[calc(min(100cqw,820px)/1.5+256px)] w-full max-w-[820px] -translate-x-1/2">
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

              {/* Plan · Walls · 3D */}
              <div
                role="group"
                aria-label="View"
                className={`absolute left-1/2 top-0 flex -translate-x-1/2 rounded-full bg-paper p-1 shadow-[0_10px_28px_-14px_rgb(42_33_27/0.45)] transition-opacity duration-300 ${
                  ready ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {VIEWS.map(([v, label]) => (
                  <button key={v} type="button" aria-pressed={view === v} disabled={!ready} onClick={() => showView(v)} className={pill(view === v)}>
                    {label}
                  </button>
                ))}
              </div>

              {/* how to turn it: over the room's floor, after the build */}
              {turnable && cue !== "off" && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-[60px] flex flex-col items-center justify-center transition-opacity 1080:top-[68px] ${
                    cue === "gone" ? "opacity-0 duration-300" : "opacity-100 duration-500 starting:opacity-0"
                  }`}
                  style={{ bottom: cardH + 22, paddingTop: "22%" }}
                >
                  <div className="flex flex-col items-center px-16 py-9 [background:radial-gradient(closest-side,rgb(255_255_255/0.82),rgb(255_255_255/0.62)_55%,rgb(255_255_255/0))]">
                    <p className="font-display text-[20px] font-semibold tracking-[-0.01em] text-ink/70 700:text-[23px] 1440:text-[25px]">
                      <span className="pointer-coarse:hidden">Drag to turn it</span>
                      <span className="hidden pointer-coarse:inline">Swipe to turn it</span>
                    </p>
                    <TurnArc dot={dot} />
                  </div>
                </div>
              )}

              {/* wall by wall */}
              {view === "front" && walls.length > 1 && (
                <div
                  className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-paper p-1 shadow-[0_10px_28px_-14px_rgb(42_33_27/0.45)]"
                  style={{ bottom: cardH + 12 }}
                >
                  <button
                    type="button"
                    aria-label="Previous wall"
                    onClick={() => stepWall(-1)}
                    className="grid h-9 w-9 place-items-center rounded-full text-ink/70 hover:bg-stone hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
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
                    className="grid h-9 w-9 place-items-center rounded-full text-ink/70 hover:bg-stone hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                  >
                    <HiChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* under the room: what they pick, beside what it does to the
                  estimate (the choices first, the estimate as its total) */}
              <div
                ref={card}
                className="pointer-events-none absolute bottom-0 left-1/2 w-full max-w-[760px] -translate-x-1/2 rounded-[22px] border border-line bg-paper @container"
              >
                <div className="grid grid-cols-[minmax(0,1fr)] @min-[700px]:grid-cols-[auto_minmax(0,1fr)]">
                  <div className="flex flex-wrap gap-x-5 gap-y-3 px-4 pb-3.5 pt-4 @min-[400px]:px-5 @min-[520px]:gap-x-8 @min-[520px]:px-6 @min-[700px]:py-5 @min-[700px]:pr-7">
                    <Pick label="Door style" kind="style" options={STYLES.map(([value, label]) => ({ value, label }))} value={pick.style} onPick={(v) => choose("style", v)} />
                    <Pick label="Boxes" options={choices.box} value={pick.box} onPick={(v) => choose("box", v)} />
                    <Pick label="Doors" options={choices.doors} value={pick.doors} onPick={(v) => choose("doors", v)} />
                  </div>
                  <div className="border-t border-line px-4 pb-4 pt-3.5 @min-[400px]:px-5 @min-[520px]:flex @min-[520px]:items-center @min-[520px]:gap-6 @min-[520px]:px-6 @min-[700px]:block @min-[700px]:border-l @min-[700px]:border-t-0 @min-[700px]:py-5 @min-[700px]:pl-7">
                    <div className="shrink-0">
                      <p className="font-display text-[13px] font-semibold text-oak-deep">Estimate for this kitchen</p>
                      <p
                        aria-live={phase === "play" ? "off" : "polite"}
                        className="mt-0.5 whitespace-nowrap font-display text-[clamp(26px,7.4vw,32px)] font-semibold leading-tight tracking-[-0.02em] tabular-nums @min-[700px]:text-[clamp(26px,4.1cqw,32px)]"
                      >
                        {figure}
                      </p>
                    </div>
                    <p className="mt-1 text-balance text-[13.5px] leading-relaxed text-muted @min-[520px]:mt-0 @min-[700px]:mt-1">
                      {count} cabinets, made in our shop, delivered and installed. Countertops and appliances aren&apos;t in it.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// one of the kitchen's choices: its name, the options as swatches (or the
// door styles' two drawings), and under them the name of the one picked, or
// of the one pointed at while it's pointed at
function Pick({ label, options, value, onPick, kind = "swatch" }) {
  const [peek, setPeek] = useState(null);
  const shown = options.find((o) => o.value === (peek ?? value));
  return (
    <div role="group" aria-label={label} className="min-w-0">
      <p className="pointer-events-none font-display text-[12.5px] font-semibold text-oak-deep">{label}</p>
      <div className="mt-2 flex gap-1.5">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              aria-label={o.label}
              onClick={() => onPick(o.value)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(o.value)}
              onPointerLeave={() => setPeek(null)}
              onFocus={() => setPeek(o.value)}
              onBlur={() => setPeek(null)}
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full outline-none ring-offset-2 ring-offset-paper transition-[scale,box-shadow,background-color,color] duration-200 focus-visible:ring-2 focus-visible:ring-oak ${
                kind === "style" ? (on ? "bg-bark text-cream" : "bg-stone text-ink/65 hover:text-ink") : ""
              } ${on ? "ring-2 ring-bark" : "hover:scale-110"}`}
              style={kind === "style" ? undefined : { background: SWATCH[o.value] ?? "#d9d6d1" }}
            >
              {kind === "style" ? <StyleIcon kind={o.value} /> : <span aria-hidden="true" className="pointer-events-none h-full w-full rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" />}
            </button>
          );
        })}
      </div>
      <p aria-hidden="true" className={`pointer-events-none mt-1.5 whitespace-nowrap text-[13.5px] font-medium ${peek && peek !== value ? "text-muted" : "text-ink"}`}>
        {shown?.label}
      </p>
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

// a point on the cue's arc, p from -1 (its left end) to 1 (its right)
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
  const w = 6.5;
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

// the arc the dot slides along: the front of a turntable, seen from above it
function TurnArc({ dot }) {
  const pad = 12;
  const w = ARC.r * 2 + pad * 2;
  const h = ARC.ry + pad * 2;
  return (
    <div className="relative mt-1.5" style={{ width: w, height: h }}>
      <svg viewBox={`${-w / 2} ${-pad} ${w} ${h}`} width={w} height={h} className="absolute inset-0 overflow-visible">
        <g fill="none" stroke="var(--color-ink)" strokeOpacity="0.42" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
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
        className="absolute left-1/2 top-0 -ml-[9px] h-[18px] w-[18px] rounded-full border-[3px] border-paper bg-bark shadow-[0_0_0_6px_rgb(203_165_113/0.28),0_6px_14px_-4px_rgb(42_33_27/0.5)]"
        style={{ marginTop: pad - 9 }}
      />
    </div>
  );
}
