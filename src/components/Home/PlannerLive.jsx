"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import Eyebrow from "@/components/UI/Eyebrow";
import PillButton, { shortCta } from "@/components/UI/PillButton";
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
// sideways, the arrow keys), switch the doors' finish, the door style and
// the boxes, and the estimate moves with them. Every figure is the
// planner's own estimate for that kitchen, worked out on the server with the prices saved at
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
// 12-18 again (the user: "as the number is bottom right and as you pick the
// different options you dont see the number change, make the layout so you
// see the 3d modal, the estimated number and the options"; "Drag to rotate"
// and the line under the estimate out; the boxes among the options; on a
// phone every option on the screen, none past its edge): a configurator. The
// room, and beside it from 900px (under it before) a panel with the estimate
// at its top and the choices under it, the doors' finishes as swatches, the
// door style and the boxes as two-way switches, so the room, the figure and
// what changes it are in view together; a new figure comes up into place
// from oak. On a phone the room is as tall as the window leaves, the choices
// sit in rows beside their names and the swatches go without theirs (the
// picked one is named under "Doors"); on a tablet the card is two by two.
// All of it fits one screen, the floating button clear of the choices.
// 12-19 (the user: "lets remove the \"Plan, Walls 3d\". I think having the 3d
// only visible is good"; "on mobile when I scroll the floating button…
// vibrates or twitches"): the room only in 3D, its switch gone; the button
// floats as a fixed one (a phone moves it with its toolbar; a sticky one
// was put back in place a moment late as the toolbar slid, and shook),
// shown from when the room comes into view until its own place under the
// card comes up to it, where the one resting there takes over.
// It builds and turns with Reduce Motion on too (12-19, the user: on their
// phone, which has it on, "the 3d is just there and not animating as it
// should when we reach it like it is on desktop"; as the hero's rolling word).
// 12-20 (the user: "this also allows us to have a 3d planner section in the
// service pages"): each room page has its own room in it (lib/plannerDemo:
// a walk-in closet, a bathroom's double vanity, a laundry room, a TV wall
// and bar) and its own words (`words`): "See your closet before we build
// it", "Turn this closet…", "Estimate for this closet", and the button opens
// the planner on that room's cabinets (/design?room=closet). The homepage
// keeps its kitchen and its words.
// 12-22 (the user: "when I touch the 3d model while its animating it just
// stops… make it so untill the animation is going on I can touch the model,
// so the animation plays… if we interact duing the animation the model moved
// simoultenious to where its at currently dont just have it snap"): a press
// ends nothing any more (on a phone it was any touch, even one that only
// scrolled the page: the build jumped to its end and the camera to its last
// view). A drag during the build turns the room from wherever the camera is
// on its way down, on top of that way (`off`), and the build goes on; it
// ends where the two together leave it. A finish or style picked during the
// build puts the rest of the cabinets in at once, the camera still coming
// down. The turn after the build goes on under a drag too, the two adding up.
// Without script: a still of it (`poster`) and the estimate.

const PLAY = { first: 350, per: 120, tilt: 3800 }; // ms
const FROM = { yaw: 0, pitch: 1.45 }; // straight down, wall A at the top, as the plan
const TO = { yaw: -0.55, pitch: 0.62 }; // where the planner's 3D opens
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
// the turn after the build: twice back and forth, the room turned as a drag
// of CUE.px each way would turn it (back where it was at the end)
const CUE = { wait: 450, ms: 4600, px: 46 };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// his orbit's rates and bounds (the bridge's embed.turn and zoom)
const ORBIT = { yaw: 0.008, pitch: 0.006, low: 0.08, high: 1.45, near: 0.45, far: 1.8 };

// where the room is drawn in the frame
function padsFor() {
  const w = window.innerWidth >= 900;
  return { l: w ? 24 : 6, r: w ? 24 : 6, t: w ? 28 : 18, b: w ? 28 : 26 };
}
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

// the homepage's words; a room page gives its own
const HOME_WORDS = {
  title: "See it before we build it",
  line: "Turn this kitchen, try other doors, and watch the estimate follow.",
  what: "kitchen",
  cta: "Draw my room in 3D",
  href: "/design",
};

export default function PlannerLive({ demo, poster, words = HOME_WORDS }) {
  const { title, line, what, cta, href } = { ...HOME_WORDS, ...words };
  const { room, choices, table, steps, start } = demo;
  const section = useRef(null);
  const stage = useRef(null);
  const frame = useRef(null);
  const bridge = useRef(null);
  const raf = useRef(0);
  const spin = useRef(0);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  // wait (not built yet), play (building), done
  const [phase, setPhase] = useState("wait");
  const [built, setBuilt] = useState(steps.length);
  const [pick, setPick] = useState(start);
  // the turn after the build: off, play, rest (still, until they turn it)
  const [cue, setCue] = useState("off");
  const turned = useRef(false);
  // during the build: playing, the way's view now, what they've turned on top of it, all in at once
  const playing = useRef(false);
  const base = useRef({ yaw: FROM.yaw, pitch: FROM.pitch });
  const off = useRef({ yaw: 0, pitch: 0, zoom: 1 });
  const rush = useRef(false);
  const [rushed, setRushed] = useState(false);

  useEffect(() => setMounted(true), []);

  const embed = () => bridge.current?.embed;
  const pads = () => padsFor();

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
      b.embed.build(0);
      b.embed.look(FROM.yaw, FROM.pitch);
      setBuilt(0);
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

  // the stage changes size (the window): fitted again
  useEffect(() => {
    if (!mounted) return;
    let f = 0;
    const send = () => {
      cancelAnimationFrame(f);
      f = requestAnimationFrame(() => embed()?.frame(pads()));
    };
    send();
    const ro = new ResizeObserver(send);
    if (stage.current) ro.observe(stage.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(f);
    };
  }, [mounted, ready]);

  // the build: once, when the room is well in view; it ends where the camera
  // is (the way's last view, and whatever they turned on top of it)
  const finish = useCallback(() => {
    cancelAnimationFrame(raf.current);
    playing.current = false;
    const e = embed();
    if (!e) return;
    e.build(e.count());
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
        playing.current = true;
        const tick = (now) => {
          const t = now - t0;
          const k = rush.current ? n : Math.max(0, Math.min(n, Math.floor((t - PLAY.first) / PLAY.per) + 1));
          if (k !== shown) {
            shown = k;
            e.build(k);
            setBuilt(k);
          }
          const u = smooth(Math.min(1, t / PLAY.tilt));
          const way = { yaw: lerp(FROM.yaw, TO.yaw, u), pitch: lerp(FROM.pitch, TO.pitch, u) };
          base.current = way;
          const o = off.current;
          e.look(way.yaw + o.yaw, clamp(way.pitch + o.pitch, ORBIT.low, ORBIT.high));
          if (o.zoom !== 1) e.zoom(o.zoom);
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

  // the turn after the build (unless they turned it during the build); a
  // drag while it plays adds to it, the two together
  useEffect(() => {
    if (phase !== "done" || cue !== "off" || turned.current) return;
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

  // a pick during the build: the rest of the cabinets in at once (the
  // estimate then is the whole kitchen's), the camera still on its way
  const act = (fn) => () => {
    if (!embed()) return;
    if (phase === "play" && !rush.current) {
      rush.current = true;
      setRushed(true);
    }
    fn(embed());
  };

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
      if (playing.current) {
        // during the build: on top of the camera's way (the build draws it)
        const o = off.current;
        const b = base.current;
        o.yaw -= q.x * ORBIT.yaw;
        o.pitch = clamp(b.pitch + o.pitch + q.y * ORBIT.pitch, ORBIT.low, ORBIT.high) - b.pitch;
        o.zoom = clamp(o.zoom * q.z, ORBIT.near, ORBIT.far);
      } else {
        if (q.x || q.y) e?.turn(q.x, q.y);
        if (q.z !== 1) e?.zoom(q.z);
      }
      pending.current = { x: 0, y: 0, z: 1, f: 0 };
    });
  };
  const turnable = ready;
  const spread = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y) || 1;
  };
  // (a press alone changes nothing: on a phone it may only be the start of a scroll)
  const onDown = (ev) => {
    if (!turnable || ev.button > 0) return;
    cancelAnimationFrame(spin.current);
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
      turned.current = true;
      push(0, 0, g.pinch / d);
      g.pinch = d;
      return;
    }
    // his: nothing until it has moved 6px, then every pixel counts
    if (!g.moved && Math.hypot(ev.clientX - g.x, ev.clientY - g.y) < 6) return;
    g.moved = true;
    turned.current = true;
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
    turned.current = true;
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
      pinchable.current(0, 0, Math.exp(ev.deltaY * 0.01));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // the floating button: off (the room not yet in view), on (floating at
  // the window's foot), rest (its own place under the card has come up to
  // it: the one there takes over). Between on and rest at once, so the two
  // never show apart; in from off with a fade.
  const box = useRef(null);
  const restAt = useRef(null);
  const [float, setFloat] = useState({ mode: "off", instant: false });
  useEffect(() => {
    let f = 0;
    const check = () => {
      f = 0;
      const b = box.current?.getBoundingClientRect();
      const r = restAt.current?.getBoundingClientRect();
      if (!b || !r) return;
      const vh = window.innerHeight;
      const gap = window.innerWidth >= 700 ? 24 : 16;
      const next = b.top > vh - 160 ? "off" : r.bottom <= vh - gap + 0.5 ? "rest" : "on";
      setFloat((cur) => (cur.mode === next ? cur : { mode: next, instant: next === "rest" || cur.mode === "rest" }));
    };
    const on = () => {
      if (!f) f = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(f);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  // the estimate shown: after each cabinet while it builds, then for what's picked
  const now = phase === "done" || !ready || rushed ? table[`${pick.style} ${pick.box} ${pick.doors}`] : null;
  const figure = now ? now.text : built > 0 ? steps[built - 1] : "$0";

  return (
    <section ref={section} data-callbar-hide className="relative isolate overflow-x-clip bg-[#100c09] text-cream" aria-labelledby="planner-title">
      <div className={`${EDGE} pb-20 pt-24 700:pb-24 700:pt-28`}>
        <div className={WRAP}>
          {/* the heading, centred over the room, one line under it */}
          <div className="flex flex-col items-center text-center">
            <Eyebrow dark center>
              3D planner
            </Eyebrow>
            <h2 id="planner-title" className={`pointer-events-none mt-4 max-w-[14em] text-cream ${TITLE}`}>
              {/* a word with a hyphen ("built-in") stays whole */}
              {title.split(" ").map((w, i) => (
                <span key={i}>
                  {i > 0 && " "}
                  {w.includes("-") ? <span className="whitespace-nowrap">{w}</span> : w}
                </span>
              ))}
            </h2>
            <p className="pointer-events-none mt-4 max-w-[34em] text-balance text-[17px] leading-relaxed text-cream/65 700:text-[18px]">
              {line}
            </p>
          </div>

        </div>

        {/* the room and, beside it from 900px (under it before), the
            estimate and the choices; from here to the section's end the
            button floating at the window's foot */}
        <div ref={box} className={`${WRAP} mt-8 700:mt-10`}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 550:gap-5 900:grid-cols-[minmax(0,1fr)_clamp(320px,30vw,420px)] 900:items-center 900:gap-6 1280:gap-10">
            <div
              ref={stage}
              className="relative -mx-4 h-[clamp(200px,min(78vw,calc(100*var(--svh)-458px)),360px)] 550:h-[clamp(300px,min(66vw,calc(100*var(--svh)-520px)),500px)] 700:-mx-6 900:mx-0 900:h-[clamp(480px,calc(100*var(--svh)-200px),680px)]"
            >
              {poster && (
                <Image
                  src={poster.src}
                  width={poster.width}
                  height={poster.height}
                  alt={poster.alt}
                  sizes="(min-width: 1080px) 1000px, 100vw"
                  className={`pointer-events-none absolute inset-x-1.5 bottom-2.5 top-[18px] h-[calc(100%-44px)] w-[calc(100%-12px)] object-contain 900:inset-x-6 900:bottom-7 900:top-7 900:h-[calc(100%-56px)] 900:w-[calc(100%-48px)] transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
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
                aria-label={turnable ? `The ${what} in 3D. The arrow keys turn it, plus and minus bring it nearer or farther.` : undefined}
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
            </div>

            {/* the estimate, and under it what changes it; in a card 560px wide
                or more (a tablet, where it runs the width) two by two: the
                estimate over the doors, the style over the boxes */}
            <div className="@container rounded-[20px] border border-white/10 bg-white/[0.035] p-4 550:p-5 900:p-6 1440:p-7">
              <div className="@min-[560px]:grid @min-[560px]:grid-flow-col @min-[560px]:grid-cols-2 @min-[560px]:grid-rows-[auto_auto] @min-[560px]:gap-x-10 @min-[560px]:gap-y-5">
                {/* its own container: the figure takes this column's width */}
                <div className="@container min-w-0">
                  <p className="pointer-events-none font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-oak 550:text-[11.5px]">Estimate for this {what}</p>
                  <p
                    aria-live={phase === "play" ? "off" : "polite"}
                    className="pointer-events-none mt-2 whitespace-nowrap font-display text-[clamp(24px,9.2cqi,36px)] font-semibold leading-none tracking-[-0.02em] tabular-nums text-cream 900:mt-2.5"
                  >
                    <span key={phase === "done" ? figure : "build"} className={phase === "done" ? "pl-tick inline-block" : "inline-block"}>
                      {figure}
                    </span>
                  </p>
                </div>
                <div className="mt-3 border-t border-white/10 550:mt-4 900:mt-6 @min-[560px]:contents">
                  <Row label="Doors" note={choices.doors.find((o) => o.value === pick.doors)?.label}>
                    <div className="grid grid-cols-4 gap-1">
                      {choices.doors.map((o) => {
                        const on = pick.doors === o.value;
                        return (
                          <button
                            key={o.value}
                            type="button"
                            aria-pressed={on}
                            onClick={() => choose("doors", o.value)}
                            className="group flex min-w-0 flex-col items-center gap-1.5 rounded-[12px] py-1 max-550:py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak"
                          >
                            <span
                              aria-hidden="true"
                              className={`h-8 w-8 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.2)] ring-2 ring-offset-2 ring-offset-[#18140f] transition-shadow duration-200 550:h-9 550:w-9 ${
                                on ? "ring-oak" : "ring-transparent group-hover:ring-white/25"
                              }`}
                              style={{ background: SWATCH[o.value] ?? "#d9d6d1" }}
                            />
                            <span className={`max-w-full truncate font-display text-[12px] font-semibold transition-colors duration-200 max-550:sr-only ${on ? "text-cream" : "text-cream/55 group-hover:text-cream/80"}`}>
                              {o.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </Row>
                  <Row label="Style">
                    <Switch options={STYLES} value={pick.style} onPick={(v) => choose("style", v)} mark={(o) => <StyleIcon kind={o.value} />} />
                  </Row>
                  <Row label="Boxes">
                    <Switch
                      options={choices.box}
                      value={pick.box}
                      onPick={(v) => choose("box", v)}
                      mark={(o) => (
                        <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.25)]" style={{ background: SWATCH[o.value] ?? "#d9d6d1" }} />
                      )}
                    />
                  </Row>
                </div>
              </div>
            </div>
          </div>

          {/* the way in, resting under the room at the section's end */}
          <div ref={restAt} className="pointer-events-none mt-10 flex justify-center 700:mt-12">
            <PillButton look="oak" shine href={href} {...shortCta(cta)} data-name="3D planner" className={`pointer-events-auto ${FLOAT_SHADOW}`}>
              {cta}
            </PillButton>
          </div>
        </div>
        {/* and floating at the window's foot on the way there (a copy: the
            one above is the one read out and reached by Tab) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-x-0 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 flex justify-center transition-opacity ease-out 700:bottom-[calc(24px+env(safe-area-inset-bottom))] ${
            float.mode === "on" ? "opacity-100" : "opacity-0"
          } ${float.instant ? "duration-0" : "duration-300"}`}
        >
          <PillButton
            look="oak"
            shine
            href={href}
            {...shortCta(cta)}
            data-name="3D planner"
            tabIndex={-1}
            className={`${float.mode === "on" ? "pointer-events-auto" : "pointer-events-none"} ${FLOAT_SHADOW}`}
          >
            {cta}
          </PillButton>
        </div>
      </div>
    </section>
  );
}

const FLOAT_SHADOW = "shadow-[0_18px_44px_-12px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.06)]";

// one of the panel's choices: its name, and the choice beside it (over it
// from 900px, where the panel is narrow)
function Row({ label, note, children }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-[60px_minmax(0,1fr)] items-center gap-2.5 border-b border-white/10 py-2.5 last:border-b-0 last:pb-0 550:grid-cols-[64px_minmax(0,1fr)] 550:gap-3 550:py-3 900:grid-cols-[minmax(0,1fr)] 900:gap-2.5 900:py-4 @min-[560px]:grid-cols-[minmax(0,1fr)] @min-[560px]:gap-2.5 @min-[560px]:border-b-0 @min-[560px]:py-0"
    >
      <div className="pointer-events-none min-w-0">
        <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.18em] text-cream/50 550:text-[11px]">{label}</p>
        {/* on a phone the swatches go without their names: the picked one here */}
        {note && (
          <p aria-hidden="true" className="mt-1 font-display text-[11.5px] font-semibold leading-tight text-cream 550:hidden">
            {note}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

// a choice of two (or more, two to a row): the door style, the boxes
function Switch({ options, value, onPick, mark }) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-[14px] border border-white/12 bg-white/[0.04] p-1">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(o.value)}
            className={`flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-[10px] px-2 font-display text-[12px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak 550:gap-2 550:text-[13px] ${
              on ? "bg-cream text-ink" : "text-cream/70 hover:bg-white/[0.06] hover:text-cream"
            }`}
          >
            <span className="contents max-400:hidden">{mark(o)}</span>
            <span className="truncate">{o.label}</span>
          </button>
        );
      })}
    </div>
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
