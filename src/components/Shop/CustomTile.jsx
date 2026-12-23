"use client";

import { useEffect, useRef, useState } from "react";
import { PiPencilSimpleLine } from "react-icons/pi";
import { WOODS, camera, draw, fitOf, footprint, widthLine } from "@/components/Shop/pieceShapes";
import PillButton from "@/components/UI/PillButton";
import { CUSTOM_PIECES } from "@/data/shop";

// "Made to your measure" in the shop's list, two cards wide in its second
// row (12-23; the user's third word on it: "I reget decreasing the height.
// Lets make it the height it was so aligned wth the bottom of those cards…
// The backround let it be the gray color… For the Custom piece I am think
// to do the couple of questions but this time its not entire rooms… but
// rather pieces. So they answer a few questions so we get a rough idea and
// we call them… come up with something… creative and cool looking").
// On the cards' gray, as tall as their row from 1080px. At its right (the
// user: "switch the text and the modal") a card of its own, for a piece that
// isn't in the shop: the piece drawn on the gray (Shop/pieceShapes), filling
// it as a photo would, and under it, as the cards have, its kind, its name,
// its wood and size, and where they show a price "Priced after a call".
// Every few seconds it turns into another piece someone could ask for
// (CUSTOM_PIECES): the one there fades and the new one is put together in
// its place, its parts dropping in one after another from the back, in its
// own wood, its width measured on the floor going from the one to the other.
// At its left the title, a line on how it goes (a few questions, then we
// call) and the button; a shorter line where the tile is narrow (from 1080
// to 1279px). On a phone one under the other, the piece on top as the cards'
// photos are. It plays once it's a third in view, holds out of view and in a
// hidden tab, and plays with Reduce Motion on too, as the site's other
// drawings. The button does nothing yet (the user: "lets hold off").

const HOLD = 3000; // each piece shown, after it's come
const MORPH = 1600; // one piece into the next
const OUT = 0.2; // of the turn: the one there fades
const IN = 0.22; // the new one's first part starts to drop
const DROP = 0.28; // each part's fall
const NEXT = 0.08; // between one part's start and the next's, at most

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a, b, e) => a + (b - a) * e;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const dimsOf = (p) => `${p.W} × ${p.D} × ${p.H} in`;

export default function CustomTile({ className = "" }) {
  const root = useRef(null);
  const stage = useRef(null);
  const [size, setSize] = useState(null);
  const [s, setS] = useState({ at: 0, from: 0, t: 1, n: 0 });

  // the drawing's room
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      if (w && h) setSize({ w: Math.round(w), h: Math.round(h) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the turns: one piece into the next while it's in view
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let seen = false;
    let timer = 0;
    let raf = 0;
    const turn = () => {
      if (!seen || document.hidden) {
        timer = setTimeout(turn, 500);
        return;
      }
      const t0 = performance.now();
      setS((p) => ({ at: (p.at + 1) % CUSTOM_PIECES.length, from: p.at, t: 0, n: p.n + 1 }));
      const step = (now) => {
        const t = Math.min(1, (now - t0) / MORPH);
        setS((p) => ({ ...p, t }));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      timer = setTimeout(turn, MORPH + HOLD);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        const first = !seen && e.intersectionRatio >= 0.34 && !timer;
        seen = e.intersectionRatio >= 0.34;
        if (first) timer = setTimeout(turn, 1400);
      },
      { threshold: [0, 0.34] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, []);

  const cur = CUSTOM_PIECES[s.at];
  const was = CUSTOM_PIECES[s.from];

  let art = null;
  if (size) {
    const { w, h } = size;
    const floor = h - 34;
    const camOf = (p) => camera({ ppi: fitOf(p, w, h), cx: w / 2, floor, mid: 24 });
    const turning = s.t < 1;
    // first the one there fades where it stands, then the new one is put
    // together in its place, a part at a time from the back, each dropping
    // in; the measure on the floor goes from the one width to the other
    const gone = turning ? clamp01(s.t / OUT) : 1;
    const cam = turning && gone < 1 ? camOf(was) : camOf(cur);
    const parts = draw(cur.type, cur, WOODS[cur.wood].rgb, cam);
    const next = Math.min(NEXT, (0.97 - IN - DROP) / Math.max(1, parts.length - 1));
    const fall = (i) => (turning ? clamp01((s.t - IN - i * next) / DROP) : 1);
    const lift = (i) => (1 - ease(fall(i))) * Math.min(cur.H * 0.4, 16);
    const built = turning ? draw(cur.type, cur, WOODS[cur.wood].rgb, cam, lift) : parts;
    const landed = built.reduce((n, _, i) => n + fall(i), 0) / built.length;
    const old = turning && gone < 1 ? draw(was.type, was, WOODS[was.wood].rgb, cam) : null;
    const span = gone < 1 ? was.W : mix(was.W, cur.W, ease(clamp01((s.t - IN) / (1 - IN))));
    const line = widthLine({ W: span, D: gone < 1 ? was.D : cur.D }, cam, 4.5);
    const shadow = (p, o) => {
      const f = footprint(p, cam);
      return o > 0.001 ? <ellipse cx={f.cx} cy={f.cy + 2} rx={f.w * 0.62} ry={Math.max(8, f.h * 0.95)} fill="url(#ct-shadow)" opacity={o} /> : null;
    };
    const paths = (list) => list.map((f, k) => <path key={k} d={f.d} fill={f.fill} stroke={f.stroke} strokeWidth="0.6" strokeLinejoin="round" />);
    art = (
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="absolute inset-0" aria-hidden="true">
        <defs>
          <radialGradient id="ct-shadow">
            <stop offset="0" stopColor="#000" stopOpacity="0.2" />
            <stop offset="0.6" stopColor="#000" stopOpacity="0.07" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        {old ? (
          <g opacity={1 - ease(gone)}>
            {shadow(was, 1)}
            {old.map((part, i) => (
              <g key={i}>{paths(part)}</g>
            ))}
          </g>
        ) : (
          <>
            {shadow(cur, landed)}
            {built.map((part, i) => {
              const o = clamp01(fall(i) / 0.35);
              return o > 0.001 ? (
                <g key={i} opacity={o < 1 ? o : undefined}>
                  {paths(part)}
                </g>
              ) : null;
            })}
          </>
        )}
        <path d={line.d} fill="none" stroke="rgb(42 33 27 / 0.42)" strokeWidth="1" opacity={gone < 1 ? 1 - ease(gone) : 1} />
        <text x={line.x} y={line.y + 19} textAnchor="middle" opacity={gone < 1 ? 1 - ease(gone) : 1} className="fill-ink/60 font-display text-[12px] font-semibold tabular-nums">
          {Math.round(span)} in
        </text>
      </svg>
    );
  }

  return (
    <div ref={root} className={`custom-tile @container relative h-full overflow-hidden rounded-[4px] bg-studio text-ink ${className}`}>
      <div className="grid h-full grid-cols-1 gap-y-6 px-5 pb-6 pt-5 @min-[440px]:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] @min-[440px]:gap-x-5 @min-[440px]:p-5 @min-[620px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] @min-[620px]:gap-x-6 @min-[620px]:p-6 @min-[760px]:gap-x-10 @min-[760px]:p-8">
        {/* what it is and the way to it, at the left */}
        <div className="flex flex-col items-start justify-center @min-[620px]:border-r @min-[620px]:border-ink/10 @min-[620px]:pr-6 @min-[760px]:pr-10">
          <h3 className="pointer-events-none text-balance font-title text-[27px] font-[450] leading-[1.1] tracking-[-0.012em] @min-[440px]:text-[23px] @min-[620px]:text-[26px] @min-[760px]:text-[31px] @min-[900px]:text-[34px]">
            Made to your measure
          </h3>
          <p className="pointer-events-none mt-3 max-w-[26em] text-pretty text-[15px] leading-[1.55] text-ink/75 @min-[440px]:hidden @min-[620px]:block @min-[620px]:text-[14px] @min-[760px]:mt-4 @min-[760px]:text-[15.5px]">
            Not in the shop, or not in your size? Answer a few questions about the piece, its size and its wood. We call you to go over it, then give you its price.
          </p>
          <p className="pointer-events-none mt-3 hidden text-pretty text-[14px] leading-[1.5] text-ink/75 @min-[440px]:block @min-[620px]:hidden">
            Tell us about it in a few questions. We call you, then give you its price.
          </p>
          <PillButton look="bark" size="sm" icon={PiPencilSimpleLine} className="mt-5 @max-[439px]:w-full @max-[439px]:justify-between @min-[760px]:mt-7">
            <span className="@max-[759px]:hidden">Design your own custom piece</span>
            <span className="@min-[760px]:hidden">Design your own</span>
          </PillButton>
        </div>

        {/* a card of its own, at the right (on top on a phone, as the cards'
            photos): the piece, then its caption */}
        <div className="flex min-h-0 flex-col @max-[439px]:order-first">
          <div ref={stage} className="pointer-events-none relative h-[250px] select-none 550:h-[290px] @min-[440px]:h-auto @min-[440px]:min-h-[180px] @min-[440px]:flex-1 max-1080:@min-[440px]:min-h-[280px]">
            {art}
          </div>
          <div className="pointer-events-none mt-2 px-0.5">
            <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted 700:text-[11px]">Custom</p>
            <div key={s.at} className={s.n ? "ct-cap" : undefined}>
              <p className="mt-1 truncate font-title text-[18px] font-[450] leading-tight tracking-[-0.005em] 700:text-[21px]">{cur.name}</p>
              <p className="mt-1 truncate text-[13.5px] tabular-nums text-muted 700:text-[14px]">
                {WOODS[cur.wood].name}, {dimsOf(cur)}
              </p>
            </div>
            <p className="mt-1 font-display text-[13.5px] font-semibold 700:mt-1.5 700:text-[14.5px]">Priced after a call</p>
          </div>
        </div>
      </div>
    </div>
  );
}
