"use client";

import { panelsOf } from "@/components/Start/panels";
import { BARE, BUILDS, FINISHES } from "@/data/start";

// The cabinets their answers build (round 3, the user: "be creative"), in a
// cabinetmaker's cabinet projection: fronts true to shape, depth running
// back up to the right at half scale. The room's boxes are set in place as
// bare plywood when they pick what we're building, the doors go on with
// the style, and the finish colors them, the way a job moves through the
// shop. Before a pick, a kitchen in dashed outline. Boxes in inches
// (data/start.js BUILDS), drawn back to front in the order listed.

const DX = 0.39; // a step of depth: half scale at 38 degrees
const DY = 0.31;
const P = (x, y, z) => [x - z * DX, -y + z * DY];
const pts = (list) => list.map(([x, y]) => `${r(x)},${r(y)}`).join(" ");
const r = (n) => Math.round(n * 100) / 100;

const PLY = { fill: "#e6d2ad", grain: null, edge: "#c9ae84" }; // bare plywood
const STEEL = "steel";
const LINE = "rgb(42 33 27 / 0.55)";

// a few book colors, muted, for the office's shelves
const BOOKS = ["#7b4a3a", "#3f5161", "#b89a62", "#56604a", "#8f8578", "#2f2b28", "#a3644a"];

// `uid` keeps two drawings' patterns apart (the page's and the dialog's).
// `phase`, for the homepage's steps (Home/Process), the job as it goes:
// "room" the wall and its window alone, "dashed" where the cabinets will go,
// "lines" drawn, "built" the boxes (with `style` and `finish`, their doors);
// the window stays put through all of them. Without it, as the questions
// draw it. `plain` (the homepage's rooms, drawn small on a card): no wall,
// floor or dimension, the drawing filling its box.
// the drawing's extent: the boxes, a dimension line over them, some floor
const FLOOR_Z = 34;
function viewOf(build, plain) {
  const W = build.width;
  let minX = -6, maxX = W + 6, minY = 0, maxY = 0;
  let topY = 0;
  for (const p of build.parts) {
    const z = p.wall ? 0 : (p.z ?? p.d);
    const zb = p.wall ? 0 : z - p.d;
    const a = P(p.x, p.y, z);
    const b = P(p.x + p.w, p.y + p.h, zb);
    minX = Math.min(minX, a[0]);
    maxX = Math.max(maxX, b[0]);
    minY = Math.min(minY, b[1]);
    maxY = Math.max(maxY, a[1]);
    topY = Math.max(topY, p.y + p.h);
  }
  const dimY = topY + 9;
  const [fx0, fy1] = P(-14, 0, FLOOR_Z);
  if (!plain) {
    minY = Math.min(minY, -dimY - 8);
    maxY = Math.max(maxY, fy1);
    minX = Math.min(minX, fx0);
  }
  const padX = (maxX - minX) * 0.06;
  return { vb: { x: minX - padX, y: minY - 4, w: maxX - minX + padX * 2, h: maxY - minY + 8 }, dimY };
}

// Where the homepage's request (Home/Contact, StartStage's camera) looks
// after an answer, as HB Links' blueprint does: [x, y, z, zoom] in the room's
// inches, on a front. "door": the doors the style just hung (a pull, a
// Shaker frame, a Gola channel), "wood": a run of them in the finish.
const FOCUS = {
  kitchen: { door: [96, 26, 24, 2.6], wood: [96, 44, 20, 1.6] },
  vanity: { door: [30, 21, 21, 2.3], wood: [42, 30, 21, 1.5] },
  closet: { door: [48, 30, 24, 2.3], wood: [48, 45, 24, 1.45] },
  laundry: { door: [93, 28, 24, 2.4], wood: [56, 66, 14, 1.55] },
  media: { door: [60, 22, 18, 2.4], wood: [72, 34, 16, 1.5] },
  office: { door: [12, 24, 24, 2.3], wood: [48, 40, 20, 1.45] },
  other: { door: [36, 28, 18, 2.2], wood: [36, 24, 18, 1.45] },
};

// that point as a share of the drawing (u across, v down), the drawing's
// shape and how far in; null for the whole drawing
export function focusOf(room, shot) {
  const f = room && FOCUS[room]?.[shot];
  if (!f) return null;
  const { vb } = viewOf(BUILDS[room], false);
  const [x, y] = P(f[0], f[1], f[2]);
  return { u: (x - vb.x) / vb.w, v: (y - vb.y) / vb.h, aspect: vb.w / vb.h, k: f[3] };
}

export default function BuildStage({ room, style, finish, phase = null, plain = false, uid = "bs", className = "" }) {
  const id = uid;
  const ghost = !room || phase === "dashed";
  const drawn = phase === "dashed" || phase === "lines";
  const build = BUILDS[room ?? "kitchen"];
  const W = build.width;
  const doors = Boolean(style);
  const fin = finish ? FINISHES.find((f) => f.slug === finish) : null;
  const wood = fin ?? BARE;
  const gola = style === "gola";
  const shaker = style === "shaker";

  const { vb, dimY } = viewOf(build, plain);
  const floorZ = FLOOR_Z;
  const fs = Math.max(vb.w, vb.h * 1.35) * 0.026; // labels the same size on screen whatever the room

  const finishFill = `url(#${id}-wood)`;
  const fillOf = (p) => {
    if (p.fill === STEEL) return `url(#${id}-steel)`;
    if (p.fill === "white") return "#f1f0ec";
    if (p.fill === "black") return "#1d1c1b";
    if (p.counter && !p.wood) return "#ebe6de";
    return doors || p.counter || p.leg ? finishFill : `url(#${id}-ply)`;
  };
  const pullColor = wood.pull;

  return (
    <svg
      viewBox={`${r(vb.x)} ${r(vb.y)} ${r(vb.w)} ${r(vb.h)}`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={phase ? PHASE_LABEL[phase] : ghost ? "An outline of cabinets, waiting for your answers" : "Your cabinets, drawn as you answer"}
    >
      <defs>
        <pattern id={`${id}-wood`} patternUnits="userSpaceOnUse" width="26" height="90">
          <rect width="26" height="90" fill={wood.fill} />
          {wood.grain && <Grain color={wood.grain} />}
        </pattern>
        <pattern id={`${id}-ply`} patternUnits="userSpaceOnUse" width="26" height="90">
          <rect width="26" height="90" fill={PLY.fill} />
          <Grain color={PLY.edge} soft />
        </pattern>
        <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e4e6e7" />
          <stop offset="0.5" stopColor="#c3c7ca" />
          <stop offset="1" stopColor="#a9aeb2" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dfe8ec" stopOpacity="0.85" />
          <stop offset="1" stopColor="#9fb3bd" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcd3e0" />
          <stop offset="1" stopColor="#eef2ee" />
        </linearGradient>
        <linearGradient id={`${id}-mirror`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef1f2" />
          <stop offset="1" stopColor="#c4ccd0" />
        </linearGradient>
        <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3d42" />
          <stop offset="0.45" stopColor="#17181a" />
          <stop offset="1" stopColor="#0d0d0e" />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9cbb6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d9cbb6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9e9e9" stopOpacity="0" />
          <stop offset="0.5" stopColor="#e9e9e9" stopOpacity="0.85" />
          <stop offset="1" stopColor="#e2e2e2" />
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor="#2a211b" stopOpacity="0.22" />
          <stop offset="1" stopColor="#2a211b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the room: a wall fading up, a floor of boards fading forward */}
      {!plain && (
        <>
          <rect x={-14} y={-dimY - 10} width={W + 28} height={dimY + 10} fill={`url(#${id}-wall)`} />
          <polygon points={pts([P(-14, 0, 0), P(W + 14, 0, 0), P(W + 14, 0, floorZ), P(-14, 0, floorZ)])} fill={`url(#${id}-floor)`} />
          {[7, 14, 21, 28].map((z) => (
            <line
              key={z}
              x1={P(-14, 0, z)[0]}
              y1={P(-14, 0, z)[1]}
              x2={P(W + 14, 0, z)[0]}
              y2={P(W + 14, 0, z)[1]}
              stroke="#c8b79f"
              strokeOpacity={0.5 - z / 70}
              strokeWidth="0.25"
            />
          ))}
        </>
      )}
      <line className="build-floor" x1={plain ? -6 : -14} y1={0} x2={plain ? W + 6 : W + 14} y2={0} stroke="#bfae95" strokeWidth="0.35" />

      {/* the room's own window or mirror, there from the first step */}
      {phase && (
        <g className="build-wall">
          {build.parts
            .filter((p) => p.wall)
            .map((p, i) => (
              <WallItem key={i} p={p} id={id} />
            ))}
        </g>
      )}

      {phase === "room" ? null : drawn || ghost ? (
        <g
          key={phase ?? "ghost"}
          className="build-ghost"
          fill={phase === "lines" ? "#ffffff" : "none"}
          fillOpacity={phase === "lines" ? 0.55 : undefined}
          stroke={phase === "lines" ? "#4b3c30" : "#8d7d6c"}
          strokeWidth={phase === "lines" ? "0.4" : "0.45"}
          strokeDasharray={phase === "lines" ? undefined : "1.6 1.4"}
          strokeOpacity={phase === "lines" ? "0.9" : "0.75"}
          strokeLinejoin="round"
        >
          {build.parts
            .filter((p) => !p.wall)
            .map((p, i) => (phase === "lines" ? <LineBox key={i} p={p} /> : <Outline key={i} p={p} />))}
        </g>
      ) : (
        <g key={room}>
          {/* soft shadows under what floats */}
          {build.parts
            .filter((p) => !p.wall && !p.counter && !p.fill && p.y > 2 && p.y < 40)
            .map((p, i) => {
              const [cx, cy] = P(p.x + p.w / 2, 0, (p.z ?? p.d) - p.d / 2);
              return <ellipse key={`s${i}`} cx={cx} cy={cy} rx={p.w * 0.62} ry={p.d * DY * 1.1} fill={`url(#${id}-shadow)`} className="build-part" style={{ "--i": i }} />;
            })}
          {build.parts.map((p, i) =>
            phase && p.wall ? null : (
            <g key={i} className="build-part" style={{ "--i": i }}>
              {p.wall ? (
                <WallItem p={p} id={id} />
              ) : (
                <Box
                  p={p}
                  i={i}
                  id={id}
                  fill={fillOf(p)}
                  doors={doors}
                  gola={gola}
                  shaker={shaker}
                  pull={pullColor}
                  frontKey={`${style}-${finish}`}
                />
              )}
            </g>
            ),
          )}
        </g>
      )}

      {/* how long the run is, over it */}
      {!plain && (
      <>
      <g className="pointer-events-none" stroke="#6e6256" strokeWidth="0.3">
        <line x1={0} y1={-dimY} x2={W} y2={-dimY} />
        <line x1={0} y1={-dimY - 2} x2={0} y2={-dimY + 2} />
        <line x1={W} y1={-dimY - 2} x2={W} y2={-dimY + 2} />
      </g>
      <text
        x={W / 2}
        y={-dimY + fs * 0.36}
        textAnchor="middle"
        fontSize={fs}
        className="font-display"
        fontWeight="600"
        letterSpacing={fs * 0.08}
        fill="#6e6256"
        stroke="#ffffff"
        strokeWidth={fs * 0.6}
        paintOrder="stroke"
      >
        {ghost && !phase ? "YOUR PROJECT" : feet(W)}
      </text>
      </>
      )}
    </svg>
  );
}

const PHASE_LABEL = {
  room: "The wall to be measured, with its window",
  dashed: "Where the cabinets will go, in dashed lines",
  lines: "The cabinets drawn to the wall's measurements",
  built: "The cabinets built",
};

const feet = (inches) => {
  const ft = Math.round((inches / 12) * 2) / 2;
  return `≈ ${ft} FT`;
};

// vertical grain, drawn once into the wood's pattern tile
function Grain({ color, soft = false }) {
  const lines = [
    "M3 0 C 4 22, 2 44, 3.5 66 S 3 84, 3 90",
    "M7.5 0 C 8.5 18, 6.5 40, 8 60 S 7 82, 7.5 90",
    "M11 0 C 12.5 30, 9.5 46, 11.5 70 S 11 86, 11 90",
    "M15.5 0 C 14 20, 17 38, 15 58 S 16 80, 15.5 90",
    "M19 0 C 20.5 26, 18 50, 19.5 72 S 19 86, 19 90",
    "M23 0 C 22 16, 24.5 36, 22.5 56 S 23.5 80, 23 90",
  ];
  return (
    <g fill="none" stroke={color} strokeWidth="0.35">
      {lines.map((d, i) => (
        <path key={i} d={d} strokeOpacity={(soft ? 0.25 : 0.45) + (i % 3) * 0.12} />
      ))}
      {!soft && <path d="M9 30 C 13 22, 17 22, 19 34 M10 34 C 13 28, 16 28, 18 37" strokeOpacity="0.4" />}
    </g>
  );
}

// a box's three faces as dashed lines (the empty drawing)
function Outline({ p }) {
  if (p.wall) return <rect x={p.x} y={-p.y - p.h} width={p.w} height={p.h} />;
  const z = p.z ?? p.d, zb = z - p.d;
  const { x, y, w, h } = p;
  return (
    <>
      <rect x={P(x, y + h, z)[0]} y={P(x, y + h, z)[1]} width={w} height={h} />
      <polyline points={pts([P(x, y + h, z), P(x, y + h, zb), P(x + w, y + h, zb), P(x + w, y, zb), P(x + w, y, z)])} />
    </>
  );
}

// a box as the drawings show it (the homepage's "lines" step): its top, side
// and front in solid lines, filled with the paper so what's behind doesn't
// show through, the doors and drawers marked on the front
function LineBox({ p }) {
  const z = p.z ?? p.d, zb = z - p.d;
  const { x, y, w, h } = p;
  const [fx, fy] = P(x, y + h, z);
  const top = [P(x, y + h, z), P(x + w, y + h, z), P(x + w, y + h, zb), P(x, y + h, zb)];
  const side = [P(x + w, y, z), P(x + w, y + h, z), P(x + w, y + h, zb), P(x + w, y, zb)];
  const kick = p.kick ? 4 : 0;
  const open = !p.front || p.fill || p.counter || ["shelves2", "shelves3", "shelves6", "books", "hang", "plain"].includes(p.front);
  return (
    <>
      <polygon points={pts(side)} />
      <polygon points={pts(top)} />
      <rect x={fx} y={fy} width={w} height={h} />
      {kick > 0 && <line x1={fx} y1={fy + h - kick} x2={fx + w} y2={fy + h - kick} strokeWidth="0.25" />}
      {!open &&
        panelsOf(p, { x: fx, y: fy, w, h: h - kick }).map((pn, k) => (
          <rect key={k} x={pn.x + 0.5} y={pn.y + 0.5} width={pn.w - 1} height={pn.h - 1} fill="none" strokeWidth="0.22" strokeOpacity="0.7" />
        ))}
    </>
  );
}

function WallItem({ p, id }) {
  const { x, w, h } = p;
  const yTop = -p.y - p.h;
  if (p.wall === "window") {
    return (
      <g>
        <rect x={x - 1.5} y={yTop - 1.5} width={w + 3} height={h + 3} fill="#ffffff" stroke={LINE} strokeWidth="0.3" />
        <rect x={x} y={yTop} width={w} height={h} fill={`url(#${id}-sky)`} stroke={LINE} strokeWidth="0.25" />
        <line x1={x + w / 2} y1={yTop} x2={x + w / 2} y2={yTop + h} stroke="#ffffff" strokeWidth="1.4" />
        <line x1={x} y1={yTop + h * 0.45} x2={x + w} y2={yTop + h * 0.45} stroke="#ffffff" strokeWidth="1.4" />
        <path d={`M${x + 3} ${yTop + h - 4} l 9 -12 M${x + 6} ${yTop + h - 3} l 7 -9`} stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.5" />
        <rect x={x - 3} y={yTop + h + 1.5} width={w + 6} height={1.6} fill="#ffffff" stroke={LINE} strokeWidth="0.25" />
      </g>
    );
  }
  // the mirror
  return (
    <g>
      <rect x={x} y={yTop} width={w} height={h} rx={3} fill={`url(#${id}-mirror)`} stroke="#2a211b" strokeOpacity="0.7" strokeWidth="0.6" />
      <path d={`M${x + 6} ${yTop + h - 5} l 12 -16 M${x + 11} ${yTop + h - 4} l 8 -10`} stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.85" />
    </g>
  );
}

function Box({ p, i, id, fill, doors, gola, shaker, pull, frontKey }) {
  const z = p.z ?? p.d;
  const zb = z - p.d;
  const { x, y, w, h } = p;
  const [fx, fy] = P(x, y + h, z); // the front's top left
  const top = [P(x, y + h, z), P(x + w, y + h, z), P(x + w, y + h, zb), P(x, y + h, zb)];
  const side = [P(x + w, y, z), P(x + w, y + h, z), P(x + w, y + h, zb), P(x + w, y, zb)];
  const appliance = Boolean(p.fill);
  const topFill = p.front === "range" ? "#2b2a29" : fill;

  return (
    <g>
      <polygon points={pts(side)} fill={fill} stroke={LINE} strokeWidth="0.25" strokeLinejoin="round" />
      <polygon points={pts(side)} fill="#1a120c" fillOpacity="0.24" />
      <polygon points={pts(top)} fill={topFill} stroke={LINE} strokeWidth="0.25" strokeLinejoin="round" />
      <polygon points={pts(top)} fill="#ffffff" fillOpacity={p.counter ? 0.3 : 0.16} />
      {p.front === "range" && <Burners p={p} z={z} zb={zb} />}
      {p.sink && <Sink p={p} z={z} zb={zb} />}
      <rect x={fx} y={fy} width={w} height={h} fill={fill} stroke={LINE} strokeWidth="0.3" />

      {appliance ? (
        <Appliance kind={p.front} x={fx} y={fy} w={w} h={h} id={id} />
      ) : p.counter || p.leg ? null : (
        <Front
          key={frontKey}
          p={p}
          i={i}
          x={fx}
          y={fy}
          fill={fill}
          doors={doors}
          gola={gola}
          shaker={shaker}
          pull={pull}
        />
      )}
    </g>
  );
}

// ── A box's face: open (bare boxes, shelves, the closet's hanging), or its
// doors and drawers in the picked style ──────────────────────────────────
function Front({ p, i, x, y, fill, doors, gola, shaker, pull }) {
  const kick = p.kick ? 4 : 0;
  const face = { x, y, w: p.w, h: p.h - kick };
  const open = ["shelves2", "shelves3", "shelves6", "books", "hang"].includes(p.front);
  const isUpper = p.y >= 40;

  return (
    <g className="build-front" style={{ "--i": i }}>
      {kick > 0 && <rect x={x + 1.2} y={y + p.h - kick} width={p.w - 1.2} height={kick} fill="#1a120c" fillOpacity="0.55" />}
      {!doors || open ? (
        <OpenBox p={p} face={face} fill={fill} />
      ) : (
        panelsOf(p, face).map((pn, k) => (
          <Panel key={k} pn={pn} fill={fill} gola={gola} shaker={shaker} pull={pull} upper={isUpper} />
        ))
      )}
    </g>
  );
}

function Panel({ pn, fill, gola, shaker, pull, upper }) {
  let { x, y, w, h } = pn;
  // handleless: a dark channel where the pull would be, along the top of a
  // base door or drawer, along the bottom of a wall door
  const channel = gola ? 1.3 : 0;
  const ch = gola ? (upper ? { x, y: y + h - channel, w, h: channel } : { x, y, w, h: channel }) : null;
  if (gola) {
    h -= channel;
    if (!upper) y += channel;
  }
  const inset = Math.min(2.4, w * 0.17, h * 0.2);
  return (
    <g>
      {ch && <rect x={ch.x} y={ch.y} width={ch.w} height={ch.h} fill="#1a120c" fillOpacity="0.7" />}
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={LINE} strokeWidth="0.28" />
      {shaker && (
        <>
          <rect x={x + inset} y={y + inset} width={w - inset * 2} height={h - inset * 2} fill="#1a120c" fillOpacity="0.07" stroke={LINE} strokeWidth="0.22" />
          <line x1={x + inset} y1={y + h - inset} x2={x + w - inset} y2={y + h - inset} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.3" />
        </>
      )}
      {pn.glass && (
        <rect
          x={x + Math.max(inset, 2)}
          y={y + Math.max(inset, 2)}
          width={w - Math.max(inset, 2) * 2}
          height={h - Math.max(inset, 2) * 2}
          fill="#cfdfe6"
          fillOpacity="0.75"
          stroke={LINE}
          strokeWidth="0.22"
        />
      )}
      {!gola && pn.pull && <Pull {...pn.pull} color={pull} />}
    </g>
  );
}

function Pull({ o, x, y, len, color }) {
  return o === "h" ? (
    <rect x={x} y={y} width={len} height={0.75} rx={0.37} fill={color} />
  ) : (
    <rect x={x} y={y} width={0.75} height={len} rx={0.37} fill={color} />
  );
}

// An open box: its back in shadow, the inside of its left side and its
// floor, shelves, books on them or clothes on a rod.
function OpenBox({ p, face, fill }) {
  const t = 0.75;
  const ix = face.x + t, iy = face.y + t, iw = face.w - t * 2, ih = face.h - t * 2;
  const ox = Math.min(p.d * DX, iw * 0.5);
  const oy = -p.d * DY;
  const count = { shelves2: 2, shelves3: 3, shelves6: 6, books: 5, hang: 0 }[p.front] ?? 2;
  const shelves = [];
  for (let k = 1; k < count; k++) shelves.push(iy + (ih * k) / count);
  const books = [];
  if (p.front === "books") {
    [iy, ...shelves].forEach((sy, row) => {
      const floor = row === count - 1 ? iy + ih : shelves[row];
      let bx = ix + ox * 0.35 + 1;
      let n = 0;
      while (bx < ix + iw - 3 && n < 14) {
        const bw = 1.1 + ((row * 7 + n * 3) % 4) * 0.35;
        const bh = Math.min(floor - sy - 2.2, 7 + ((row + n * 5) % 4) * 1.1);
        if (!((row + n) % 6 === 5)) books.push({ x: bx, y: floor + oy * 0.35 - bh, w: bw, h: bh, c: BOOKS[(row * 3 + n) % BOOKS.length] });
        bx += bw + 0.25;
        n += 1;
      }
    });
  }
  return (
    <g>
      <rect x={face.x} y={face.y} width={face.w} height={face.h} fill={fill} stroke={LINE} strokeWidth="0.28" />
      <rect x={ix} y={iy} width={iw} height={ih} fill={fill} />
      <rect x={ix} y={iy} width={iw} height={ih} fill="#1a120c" fillOpacity="0.5" />
      <polygon points={pts([[ix, iy], [ix + ox, iy], [ix + ox, iy + ih + oy], [ix, iy + ih]])} fill="#1a120c" fillOpacity="0.22" />
      <polygon points={pts([[ix, iy + ih], [ix + ox, iy + ih + oy], [ix + iw, iy + ih + oy], [ix + iw, iy + ih]])} fill={fill} />
      <polygon points={pts([[ix, iy + ih], [ix + ox, iy + ih + oy], [ix + iw, iy + ih + oy], [ix + iw, iy + ih]])} fill="#1a120c" fillOpacity="0.12" />
      {shelves.map((sy, k) => (
        <g key={k}>
          <polygon points={pts([[ix, sy], [ix + ox, sy + oy], [ix + iw, sy + oy], [ix + iw, sy]])} fill={fill} />
          <polygon points={pts([[ix, sy], [ix + ox, sy + oy], [ix + iw, sy + oy], [ix + iw, sy]])} fill="#1a120c" fillOpacity="0.1" />
          <rect x={ix} y={sy} width={iw} height={t} fill={fill} stroke={LINE} strokeWidth="0.18" />
        </g>
      ))}
      {books.map((b, k) => (
        <rect key={k} x={b.x} y={b.y} width={b.w} height={b.h} fill={b.c} stroke="#1a120c" strokeOpacity="0.3" strokeWidth="0.12" />
      ))}
      {p.front === "hang" && <Hanging ix={ix} iy={iy} iw={iw} ih={ih} ox={ox} oy={oy} />}
    </g>
  );
}

function Hanging({ ix, iy, iw, ih, ox, oy }) {
  const rodY = iy + 3 + oy * 0.5;
  const coats = ["#5a6b78", "#d9d2c4", "#7b5a44", "#3c3a38", "#a7b5a2", "#c7b08b"];
  const items = [];
  let cx = ix + ox * 0.5 + 3;
  coats.forEach((c, k) => {
    if (cx > ix + iw - 3) return;
    const cw = 4.4 + (k % 2) * 0.8;
    const len = Math.min(ih - 6, 22 + (k % 3) * 6);
    items.push({ cx, cw, len, c });
    cx += cw * 0.72;
  });
  return (
    <g>
      <line x1={ix + ox * 0.5} y1={rodY} x2={ix + iw} y2={rodY} stroke="#9aa0a4" strokeWidth="0.6" />
      {items.map((it, k) => (
        <g key={k}>
          <path d={`M${it.cx} ${rodY - 0.8} q 0.9 -0.9 0 -1.6`} fill="none" stroke="#6b6460" strokeWidth="0.25" />
          <path
            d={`M${it.cx - it.cw / 2} ${rodY + 1.6} L${it.cx} ${rodY + 0.2} L${it.cx + it.cw / 2} ${rodY + 1.6} L${it.cx + it.cw / 2 - 0.3} ${rodY + it.len} L${it.cx - it.cw / 2 + 0.3} ${rodY + it.len} Z`}
            fill={it.c}
            stroke="#1a120c"
            strokeOpacity="0.35"
            strokeWidth="0.15"
          />
        </g>
      ))}
    </g>
  );
}

// ── Appliances: their own faces ─────────────────────────────────────────
function Appliance({ kind, x, y, w, h, id }) {
  const line = { stroke: "rgb(30 30 32 / 0.45)", strokeWidth: 0.25 };
  if (kind === "fridge") {
    const split = h * 0.62;
    return (
      <g>
        <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + split} {...line} />
        <line x1={x} y1={y + split} x2={x + w} y2={y + split} {...line} />
        <rect x={x + w / 2 - 2.2} y={y + split - 22} width={0.8} height={18} rx={0.4} fill="#7d8387" />
        <rect x={x + w / 2 + 1.4} y={y + split - 22} width={0.8} height={18} rx={0.4} fill="#7d8387" />
        <rect x={x + w * 0.3} y={y + split + 2.5} width={w * 0.4} height={0.8} rx={0.4} fill="#7d8387" />
      </g>
    );
  }
  if (kind === "range") {
    return (
      <g>
        <rect x={x} y={y} width={w} height={4.5} fill="#2b2a29" />
        {[0.2, 0.35, 0.5, 0.65, 0.8].map((k) => (
          <circle key={k} cx={x + w * k} cy={y + 2.25} r={0.9} fill="#c9ccce" />
        ))}
        <rect x={x + 2} y={y + 6.5} width={w - 4} height={0.9} rx={0.45} fill="#7d8387" />
        <rect x={x + 3.5} y={y + 10} width={w - 7} height={h - 19} rx={1} fill={`url(#${id}-screen)`} />
        <rect x={x + 2} y={y + h - 6} width={w - 4} height={4} fill="#1d1c1b" fillOpacity="0.25" />
      </g>
    );
  }
  if (kind === "hood") {
    return <line x1={x} y1={y + h - 2.5} x2={x + w} y2={y + h - 2.5} {...line} />;
  }
  if (kind === "washer" || kind === "dryer") {
    const r = Math.min(w, h - 7) * 0.36;
    const cx = x + w / 2;
    const cy = y + 7 + (h - 7) / 2;
    return (
      <g>
        <line x1={x} y1={y + 6} x2={x + w} y2={y + 6} {...line} />
        <rect x={x + 2.5} y={y + 2} width={6} height={2.2} rx={0.5} fill="#2d3134" />
        <circle cx={x + w - 4} cy={y + 3} r={1.4} fill="#d6d8d9" stroke="#8c9196" strokeWidth="0.25" />
        <circle cx={cx} cy={cy} r={r + 1.6} fill="#d7dadb" stroke="#8c9196" strokeWidth="0.3" />
        <circle cx={cx} cy={cy} r={r} fill={kind === "washer" ? "#3d4a55" : "#9ea6ab"} />
        <path d={`M${cx - r * 0.5} ${cy - r * 0.3} a ${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.6} ${-r * 0.4}`} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.5" />
      </g>
    );
  }
  if (kind === "tv") {
    return (
      <g>
        <rect x={x + 0.7} y={y + 0.7} width={w - 1.4} height={h - 1.4} fill={`url(#${id}-screen)`} />
        <path d={`M${x + w * 0.55} ${y + 1} L${x + w * 0.75} ${y + 1} L${x + w * 0.45} ${y + h - 1} L${x + w * 0.25} ${y + h - 1} Z`} fill="#ffffff" fillOpacity="0.05" />
      </g>
    );
  }
  return null;
}

function Burners({ p, z, zb }) {
  const yTop = p.y + p.h;
  const spots = [
    [p.x + p.w * 0.28, z - p.d * 0.3],
    [p.x + p.w * 0.72, z - p.d * 0.3],
    [p.x + p.w * 0.28, zb + p.d * 0.32],
    [p.x + p.w * 0.72, zb + p.d * 0.32],
  ];
  return (
    <g fill="none" stroke="#8b8f92" strokeWidth="0.35">
      {spots.map(([bx, bz], k) => {
        const [cx, cy] = P(bx, yTop, bz);
        return <ellipse key={k} cx={cx} cy={cy} rx={3.6} ry={1.8} />;
      })}
    </g>
  );
}

function Sink({ p, z, zb }) {
  const s = p.sink;
  const yTop = p.y + p.h;
  const bowl = [P(s.x, yTop, z - 3), P(s.x + s.w, yTop, z - 3), P(s.x + s.w, yTop, zb + 5), P(s.x, yTop, zb + 5)];
  const [fx, fy] = P(s.x + s.w / 2, yTop, zb + 2.2);
  return (
    <g>
      <polygon points={pts(bowl)} fill="#8f969a" stroke="#5f666a" strokeWidth="0.25" strokeLinejoin="round" />
      <polygon points={pts(bowl)} fill="#1d1c1b" fillOpacity="0.18" />
      <path d={`M${fx} ${fy} l 0 -9 q 0 -3 -3 -3 l -2.2 0.8`} fill="none" stroke="#7d8387" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  );
}
