"use client";

import { useEffect, useId, useRef, useState } from "react";
import { WOODS, camera, draw, line, widthLine } from "@/components/Shop/pieceShapes";

// "Cabinets for a room" in "Is it for a room, or one piece?" (12-24, the
// user: the first picture, a kitchen's wall of cabinets, "more simple and
// easy to understand" than the 3D room, "but… not as good quality"): that
// wall again, drawn as the piece form draws its nightstand beside it
// (Shop/CustomStage): at the picture's own size, the light on the wall, a
// soft shadow under it, its length measured on the floor in front ("10 ft",
// as the nightstand's "22 in": a room, and one piece). Shaker fronts in
// white oak, a stone top, the sink under a window between the wall
// cabinets (the window in faint lines, as the nightstand's room), a pantry
// at the far end (Shop/pieceShapes' `kitchen`).
// Built the first time it's seen (the bases, the pantry, the top, the wall
// cabinets, then the sink and its faucet), as the nightstand is; `still`:
// there whole.

const DIMS = { W: 120, D: 24, H: 90 };
const VIEW = { yaw: 27, pitch: 10, mid: 45 };
const PLAY = 1700; // ms
const DROP = 0.32; // of the play, each step's fall
const STEPS = 6;
const INK = "75 60 48"; // bark
const MEASURE = "#8a6236"; // oak-deep: oak itself is lost on the sand
const WALL = -DIMS.D / 2 - 0.5;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

// the window over the sink (between the wall cabinets: x −36 to 0)
const W0 = -32.5;
const W1 = -3.5;
const Y0 = 43;
const Y1 = 84;
const rect = (x0, x1, y0, y1, z = WALL) => [
  [x0, y0, z],
  [x1, y0, z],
  [x1, y1, z],
  [x0, y1, z],
  [x0, y0, z],
];
const WINDOW = [
  rect(W0, W1, Y0, Y1),
  rect(W0 + 2.5, W1 - 2.5, Y0 + 2.5, Y1 - 2.5),
  [
    [(W0 + W1) / 2, Y0 + 2.5, WALL],
    [(W0 + W1) / 2, Y1 - 2.5, WALL],
  ],
  [
    [W0 + 2.5, Y0 + (Y1 - Y0) * 0.58, WALL],
    [W1 - 2.5, Y0 + (Y1 - Y0) * 0.58, WALL],
  ],
  rect(W0 - 1.5, W1 + 1.5, Y0 - 1.6, Y0),
];

// where it goes in a picture w × h: the camera that fits the wall and its
// measure in, with room round them (the projection scales with ppi about
// (cx, floor), so one at 1 px an inch gives the box to fit)
function fit(w, h) {
  const one = camera({ ...VIEW, ppi: 1, cx: 0, floor: 0 });
  const { W, D, H } = DIMS;
  const pts = [];
  for (const x of [-W / 2 - 1, W / 2])
    for (const y of [0, H])
      for (const z of [-D / 2, D / 2 + 1]) pts.push(one.at([x, y, z]));
  pts.push(one.at([-W / 2, 0, D / 2 + 9]), one.at([W / 2, 0, D / 2 + 9]));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const side = Math.max(14, w * 0.07);
  const above = Math.max(16, h * 0.1);
  const below = 34; // the measure's figure, and air under it
  const ppi = Math.min((w - 2 * side) / (x1 - x0), (h - above - below) / (y1 - y0));
  const left = (w - (x1 - x0) * ppi) / 2;
  const topY = above + (h - above - below - (y1 - y0) * ppi) * 0.45;
  return camera({ ...VIEW, ppi, cx: left - x0 * ppi, floor: topY - y0 * ppi });
}

export default function KitchenWall({ still = false, className = "" }) {
  const area = useRef(null);
  const [size, setSize] = useState(null);
  const [t, setT] = useState(still ? 1 : 0);
  const raf = useRef(0);
  const id = `kw${useId().replace(/[^a-z0-9]/gi, "")}`;

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w && h) setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the play starts once it has a size (its first frame drawn at it)
  const ready = Boolean(size);
  useEffect(() => {
    if (still || !ready) return;
    const t0 = performance.now();
    const tick = (now) => {
      const k = clamp01((now - t0 - 80) / PLAY);
      setT(k);
      raf.current = k < 1 ? requestAnimationFrame(tick) : 0;
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [still, ready]);

  let art = null;
  if (size) {
    const { w, h } = size;
    const cam = fit(w, h);
    const rgb = WOODS.oak.rgb;
    const next = (0.7 - DROP) / (STEPS - 1);
    const fall = (g) => clamp01((t - 0.06 - g * next) / DROP);
    // (the sink and its faucet only settle: from higher they hang in the window)
    const drop = (g) => (g === STEPS - 1 ? 4 : 16);
    const parts = t >= 1 ? draw("kitchen", DIMS, rgb, cam) : draw("kitchen", DIMS, rgb, cam, (g) => (1 - ease(fall(g))) * drop(g));
    const landed = parts.reduce((m, p) => m + fall(p.g), 0) / parts.length;
    // a step's parts together (they follow one another as they're drawn), so
    // one coming in fades as one piece, not each part through the next
    const steps = [];
    for (const part of parts) {
      const last = steps[steps.length - 1];
      if (last && last.g === part.g) last.paths.push(...part);
      else steps.push({ g: part.g, paths: [...part] });
    }
    const lines = clamp01(t / 0.45);
    const shown = clamp01((t - 0.82) / 0.18);

    const { W, D, H } = DIMS;
    const foot = (y) => line([[-900, y, WALL], [900, y, WALL]], cam);
    const [a, b] = [cam.at([-900, 0, WALL]), cam.at([900, 0, WALL])];
    const light = cam.at([(W0 + W1) / 2, (Y0 + Y1) / 2, WALL]);
    const ground = line([[-W / 2 - 1, 0, -D / 2], [W / 2, 0, -D / 2], [W / 2, 0, D / 2 - 1.5], [-W / 2 - 1, 0, D / 2 - 1.5]], cam, true);
    const under = (x0, x1) => line([[x0, 50.5, WALL], [x1, 50.5, WALL], [x1, 54, WALL], [x0, 54, WALL]], cam, true);
    const glass = line(rect(W0 + 2.5, W1 - 2.5, Y0 + 2.5, Y1 - 2.5).slice(0, 4), cam, true);
    const m = widthLine({ W, D: D + 2 }, cam, 7);
    const blur = Math.max(2, cam.at([1, 0, 0])[0] - cam.at([0, 0, 0])[0]) * 1.6;

    art = (
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="absolute inset-0 overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}l`}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <filter id={`${id}b`} filterUnits="userSpaceOnUse" x={-w} y={-h} width={w * 3} height={h * 3}>
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
        {/* the light through the window, on the wall */}
        <ellipse cx={light[0]} cy={light[1]} rx={Math.max(w, h) * 0.62} ry={Math.max(w, h) * 0.44} fill={`url(#${id}l)`} />
        <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${b[0]} ${h + 20}L${a[0]} ${h + 20}Z`} fill={`rgb(${INK} / 0.07)`} />
        <path d={foot(0) + foot(4.5)} fill="none" stroke={`rgb(${INK} / 0.22)`} strokeWidth="1" />
        {/* the window, drawn in */}
        <path d={glass} fill="#fff" opacity={0.5 * lines} />
        {WINDOW.map((l, k) => (
          <path
            key={k}
            d={line(l, cam)}
            pathLength="1"
            fill="none"
            stroke={`rgb(${INK} / 0.34)`}
            strokeWidth="1"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - clamp01(lines * 1.4 - k * 0.1)}
          />
        ))}
        {/* soft shadows: the run on the floor, the wall cabinets on the wall */}
        <g filter={`url(#${id}b)`} opacity={landed}>
          <path d={ground} fill={`rgb(${INK} / 0.34)`} />
          <path d={under(-W / 2, -36) + under(0, W / 2 - 24)} fill={`rgb(${INK} / ${0.2 * fall(3)})`} />
        </g>
        {steps.map((s) => {
          const o = clamp01(fall(s.g) / 0.3);
          return o > 0.001 ? (
            <g key={s.g} opacity={o < 1 ? o : undefined}>
              {s.paths.map((x, k) => (
                <path key={k} d={x.d} fill={x.fill} stroke={x.stroke} strokeWidth="0.6" strokeLinejoin="round" />
              ))}
            </g>
          ) : null;
        })}
        {shown > 0 && (
          <g opacity={shown < 1 ? shown : undefined}>
            <path d={m.d} fill="none" stroke={MEASURE} strokeWidth="1.25" />
            <text x={m.x} y={m.y + 21} textAnchor="middle" fill={MEASURE} className="font-display text-[12.5px] font-semibold tabular-nums">
              10 ft
            </text>
          </g>
        )}
      </svg>
    );
  }

  return (
    <span ref={area} className={`pointer-events-none block select-none ${className}`}>
      {art}
    </span>
  );
}
