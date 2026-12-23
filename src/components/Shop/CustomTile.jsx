"use client";

import { useEffect, useRef, useState } from "react";
import ShopButton from "@/components/Shop/ShopButton";

// "Design your own" in the shop's list (12-23, the user's review of the shop
// as a store, point 4: "a banner or like a card that takes the size of 2
// items… make your custom piece… On that banner would also be something…
// just be creative", in the second row). On the bark, as a store's own tile
// among the pieces: the words, and a console as a shop drawing in oak whose
// width is the point. Once in view it draws itself, then it's made wider and
// back (60 → 84 → 72 in), its width figure following; with a mouse over the
// tile it takes the width the pointer gives it (WIDE), and goes back to 72
// when the pointer leaves. The whole tile is the button, which does nothing
// yet (the user: "it would lead to nowhere… we will get to when we are done
// with the design"). It plays with Reduce Motion on too, as the site's other
// drawings do (the user's phone has it on).

const REST = 72;
const WIDE = [44, 96]; // the widths the pointer can give it, in inches
// the play once in view: [width, ms to get there, ms held]
const PLAY = [
  [60, 0, 1300],
  [84, 1300, 500],
  [REST, 1000, 0],
];
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export default function CustomTile({ className = "" }) {
  const root = useRef(null);
  const [w, setW] = useState(60);
  const [drawn, setDrawn] = useState(false);
  const want = useRef(null); // where the pointer would have it, or null
  const now = useRef(60);
  const playing = useRef(false);

  // the play, the first time it's well in view
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let t0 = 0;
    const steps = [];
    let at = 0;
    for (const [to, ms, hold] of PLAY) {
      steps.push({ from: null, to, t: at, ms });
      at += ms + hold;
    }
    const tick = (t) => {
      const k = t - t0;
      let v = now.current;
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        if (k < s.t) break;
        const from = i ? steps[i - 1].to : 60;
        v = s.ms ? from + (s.to - from) * ease(Math.min(1, (k - s.t) / s.ms)) : s.to;
      }
      if (want.current != null) {
        playing.current = false;
        return;
      }
      now.current = v;
      setW(v);
      if (k < at) raf = requestAnimationFrame(tick);
      else playing.current = false;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setDrawn(true);
        playing.current = true;
        // the stretching starts once the lines are drawn
        setTimeout(() => {
          t0 = performance.now();
          raf = requestAnimationFrame(tick);
        }, 300);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // with a mouse: the width follows the pointer, eased
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const loop = () => {
      const target = want.current ?? REST;
      const next = now.current + (target - now.current) * 0.16;
      now.current = Math.abs(next - target) < 0.05 ? target : next;
      setW(now.current);
      raf = now.current === target ? 0 : requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      want.current = WIDE[0] + (WIDE[1] - WIDE[0]) * k;
      start();
    };
    const leave = (e) => {
      if (e.pointerType !== "mouse" || want.current == null) return;
      want.current = null;
      if (!playing.current) start();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} data-play={drawn ? "" : undefined} className={`custom-tile @container group relative flex h-full flex-col overflow-hidden rounded-[4px] bg-bark text-cream ${className}`}>
      <div className="flex h-full flex-col @min-[460px]:flex-row">
        <div className="order-2 flex flex-col justify-center px-6 pb-7 pt-1 @min-[460px]:order-1 @min-[460px]:w-[45%] @min-[460px]:shrink-0 @min-[460px]:py-8 @min-[460px]:pl-8 @min-[460px]:pr-2 @min-[680px]:pl-10">
          <h3 className="pointer-events-none text-balance font-title text-[26px] font-[450] leading-[1.1] tracking-[-0.01em] @min-[460px]:text-[24px] @min-[560px]:text-[28px] @min-[680px]:text-[32px]">Made to your measurements</h3>
          <p className="pointer-events-none mt-3 max-w-[24em] text-pretty text-[15px] leading-[1.6] text-cream/80 @min-[460px]:text-[14.5px] @min-[560px]:text-[15px] @min-[680px]:text-[15.5px]">
            Any piece here in another size or wood, or one that isn&apos;t here yet. We draw it, price it and build it in our shop.
          </p>
          {/* the whole tile is this button */}
          <ShopButton look="light" size="sm" className="mt-6 self-start after:absolute after:inset-0 @max-[459px]:self-stretch">
            Design your own
          </ShopButton>
        </div>
        <div className="relative order-1 flex min-h-[150px] flex-1 items-center justify-center px-6 pt-7 @min-[460px]:order-2 @min-[460px]:px-6 @min-[460px]:py-8">
          {/* drafting paper under it, fading out at its edges */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(203_165_113/0.09)_1px,transparent_1px),linear-gradient(90deg,rgb(203_165_113/0.09)_1px,transparent_1px)] bg-[size:22px_22px] bg-center [mask-image:radial-gradient(ellipse_62%_62%_at_50%_50%,#000_30%,transparent_100%)]"
          />
          <Console w={w} />
        </div>
      </div>
    </div>
  );
}

// a media console's front in inches, `w` wide, its doors (one for every 21
// inches or so) on a dark plinth, its width dimensioned under it. The lines
// that draw themselves keep a steady width in px from the drawing's scale
// (`px`): a dash on a non-scaling stroke is counted in screen px, and the
// draw stopped part way.
const VW = 108;
const VH = 52;
const TALL = 24;
const FLOOR = 36;
function Console({ w }) {
  const box = useRef(null);
  const [unit, setUnit] = useState(2.5); // px to an inch at its size
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => el.clientWidth && setUnit(el.clientWidth / VW);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const px = (v) => (v / unit).toFixed(3);
  const x0 = (VW - w) / 2;
  const top = FLOOR - TALL;
  const plinth = 3;
  const n = Math.min(5, Math.max(2, Math.round(w / 21)));
  const dw = w / n;
  const dimY = FLOOR + 7.5;
  const s = 1.1;
  const slash = (x, y) => `M${x - s} ${y + s}L${x + s} ${y - s}`;
  const doors = Array.from({ length: n - 1 }, (_, i) => x0 + dw * (i + 1));
  return (
    <div ref={box} className="pointer-events-none relative w-full max-w-[420px]" style={{ aspectRatio: `${VW} / ${VH}` }} aria-hidden="true">
      <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full overflow-visible">
        <g fill="none" stroke="currentColor" strokeLinecap="round" className="text-oak">
          <path d={`M2 ${FLOOR}H${VW - 2}`} pathLength="1" className="ct-line opacity-30" strokeWidth={px(1)} />
          <rect x={x0 + 0.6} y={FLOOR - plinth} width={w - 1.2} height={plinth} fill="currentColor" fillOpacity="0.4" stroke="none" className="ct-fill" />
          <path d={`M${x0} ${FLOOR - plinth}V${top}H${x0 + w}V${FLOOR - plinth}Z`} pathLength="1" className="ct-line" strokeWidth={px(1.4)} strokeLinejoin="round" />
          <path d={`M${x0} ${top + 1.2}H${x0 + w}`} pathLength="1" className="ct-line opacity-70" strokeWidth={px(1)} />
          {doors.map((x, i) => (
            <path key={i} d={`M${x} ${top + 1.2}V${FLOOR - plinth}`} pathLength="1" className="ct-line opacity-80" strokeWidth={px(1)} style={{ "--k": i + 1 }} />
          ))}
          {/* the width: extension lines, the line, a slash at each end */}
          <g className="ct-dim">
            <path d={`M${x0} ${FLOOR + 1.5}V${dimY + 1.6}M${x0 + w} ${FLOOR + 1.5}V${dimY + 1.6}`} className="opacity-60" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d={`M${x0} ${dimY}H${x0 + w}`} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d={`${slash(x0, dimY)}${slash(x0 + w, dimY)}`} strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
          </g>
        </g>
      </svg>
      <span
        className="ct-figure absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-bark px-2 font-display text-[13px] font-semibold leading-none tabular-nums text-oak @min-[460px]:text-[14px]"
        style={{ left: "50%", top: `${(dimY / VH) * 100}%` }}
      >
        {Math.round(w)} in
      </span>
    </div>
  );
}
