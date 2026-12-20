"use client";

import { useEffect, useMemo, useState } from "react";
import { sceneOf } from "@/components/Start/model/rooms";

// The Process section's drawing (12-16, the user: keep it 2D for the process
// but "like 2d but it has 3d aspect", a different look from the front view
// it had). An isometric drawing, flat like an architect's axonometric: the
// kitchen the questions build in 3D (Start/model/rooms), drawn here as flat
// faces with fine edges, its walls cut like a section (dark tops), from the
// corner as the 3D one is. It goes through the job with the steps:
//   0 the room as it is, empty
//   1 measured: its walls' lengths and height, where the cabinets go dashed
//   2 drawn: every cabinet as a line drawing, the sizes kept
//   3 built in the shop: the boxes in bare plywood, open, no counters
//   4 installed: handleless, walnut, the counters, the room lived in
// The room stays put; each step's cabinets come in over it (a fade, a small
// settle; Reduce Motion: the fade). The drawing is made once it's mounted
// (the page's HTML stays light), the empty room until then.
// 12-20: a room page draws its own room (`room`: the questions' closet,
// vanity, laundry room or media wall), measured to its own size, its
// cabinets' places dashed where they go, built bare, then installed in a
// finish that suits it. The kitchen keeps its drawing as it was.

const YAW = Math.PI / 4;
const PITCH = Math.PI / 6;
const CY = Math.cos(YAW);
const SY = Math.sin(YAW);
const CP = Math.cos(PITCH);
const SP = Math.sin(PITCH);
// toward the eye (all three positive: the faces seen are +x, +y, +z)
const DIR = [SY * CP, SP, CY * CP];
const P = (x, y, z) => [x * CY - z * SY, x * SY * SP - y * CP + z * CY * SP];

const T = 5;

const INK = "#2a211b";
const CUT = "#3a2e25"; // the walls' cut tops, as a section is drawn
const MARK = "#8a6236"; // the measurements (oak-deep)
const GLASS = "#cfdee3";

const SHELL = /^(slab|floor|wall-|win\.)/;
// each room: what's only there to make it lived in (props: left out of the
// line drawing and the shop), what isn't the shop's (counters, fittings,
// appliances, mirrors: left out of the shop), and how it's finished
const ROOMS = {
  // jars, plants, lemons, stools, pendants; the counters, the sink, the plastered hood
  kitchen: { props: /^k\.(j\d|p\d|lemon|bowl|s\d|l\d)/, notBuilt: /^k\.(top|itop|sink|tap|spout|hob|hood|chim)$/, style: "gola", finish: "walnut" },
  // the towel and its bar, the mat, the soap, a plant; the top, the sinks and taps, the mirrors
  vanity: { props: /^v\.(bar|towel|mat|soap|p\d)/, notBuilt: /^v\.(top|sink\d|tap\d|sp\d|mr\d|m\d)$/, style: "gola", finish: "walnut" },
  // the clothes, shoes, rug, tray, a plant; the island's stone top
  closet: { props: /^c\.(h\d\.g|shoe|rug|tray|p\d)/, notBuilt: /^c\.itop$/, style: "slab", finish: "oak" },
  // the basket, the linen, a jar, a plant; the machines, the sink and tap
  laundry: { props: /^l\.(basket|linen|j\d|p\d)/, notBuilt: /^l\.(m\d|mc\d|dr\d|dg\d|sink|tap|spout)$/, style: "shaker", finish: "white" },
  // books, vases, the rug, the table, the sofa, a plant; the TV
  media: { props: /^m\.((L|R)\.(bk|v)|rug|tbl|sofa|vase|p\d)/, notBuilt: /^m\.(tv|scr)$/, style: "gola", finish: "walnut" },
  // books, the screen, the lamp, the chair, the rug, a plant; nothing that isn't ours (the desk top too)
  office: { props: /^o\.(ub|bb|scr|stand|lamp|seat|back|post|base|rug|p0)/, notBuilt: /^$/, style: "slab", finish: "oak" },
};

// 192 → 16′ 0″
const feet = (n) => `${Math.floor(n / 12)}′ ${Math.round(n % 12)}″`;

// ── colors ─────────────────────────────────────────────────────────────
function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex, k) {
  return `#${rgb(hex)
    .map((c) => Math.max(0, Math.min(255, Math.round(c * k))).toString(16).padStart(2, "0"))
    .join("")}`;
}

// ── the painter's order ────────────────────────────────────────────────
// Two boxes whose pictures overlap: the one on the far side of a plane
// between them is drawn first (the eye is on the + side of every axis);
// boxes that cut into each other go by their middles' depth.
function inOrder(parts) {
  const n = parts.length;
  const lo = parts.map((p) => p.c.map((c, a) => c - p.s[a] / 2));
  const hi = parts.map((p) => p.c.map((c, a) => c + p.s[a] / 2));
  const depth = parts.map((p) => p.c[0] * DIR[0] + p.c[1] * DIR[1] + p.c[2] * DIR[2]);
  const scr = parts.map((_, i) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const x of [lo[i][0], hi[i][0]])
      for (const y of [lo[i][1], hi[i][1]])
        for (const z of [lo[i][2], hi[i][2]]) {
          const [X, Y] = P(x, y, z);
          x0 = Math.min(x0, X);
          x1 = Math.max(x1, X);
          y0 = Math.min(y0, Y);
          y1 = Math.max(y1, Y);
        }
    return [x0, x1, y0, y1];
  });
  const after = Array.from({ length: n }, () => []);
  const waits = new Array(n).fill(0);
  const e = 0.01;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const a = scr[i];
      const b = scr[j];
      if (a[1] <= b[0] + e || b[1] <= a[0] + e || a[3] <= b[2] + e || b[3] <= a[2] + e) continue;
      let first = -1;
      for (let k = 0; k < 3 && first < 0; k++) {
        if (hi[i][k] <= lo[j][k] + e) first = i;
        else if (hi[j][k] <= lo[i][k] + e) first = j;
      }
      if (first < 0) first = depth[i] <= depth[j] ? i : j;
      const then = first === i ? j : i;
      after[first].push(then);
      waits[then]++;
    }
  const out = [];
  const done = new Array(n).fill(false);
  for (let left = n; left > 0; left--) {
    // the farthest of those with nothing left before them (a loop: the farthest)
    let pick = -1;
    for (let i = 0; i < n; i++) if (!done[i] && waits[i] === 0 && (pick < 0 || depth[i] < depth[pick])) pick = i;
    if (pick < 0) for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || depth[i] < depth[pick])) pick = i;
    done[pick] = true;
    out.push(parts[pick]);
    for (const j of after[pick]) waits[j]--;
  }
  return out;
}

// ── a part as flat shapes ──────────────────────────────────────────────
const pts = (list) => list.map(([x, y, z]) => P(x, y, z).map((v) => v.toFixed(2)).join(",")).join(" ");

function shapesOf(p, mode, key) {
  const [a0, a1, a2] = p.c.map((c, k) => c - p.s[k] / 2);
  const [b0, b1, b2] = p.c.map((c, k) => c + p.s[k] / 2);
  const line = mode === "line";
  const base = p.mat === "glass" ? GLASS : p.color;
  const isWall = p.id.startsWith("wall-");
  const fill = (k) => (line ? "#fff" : shade(base, k));
  const stroke = line ? INK : shade(base, p.mat === "glass" ? 0.85 : 0.74);
  const common = { stroke, strokeWidth: line ? 0.75 : 0.6, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" };

  if (p.shape === "sph") {
    const [X, Y] = P(...p.c);
    return [<circle key={key} cx={X.toFixed(2)} cy={Y.toFixed(2)} r={(p.s[0] / 2).toFixed(2)} fill={fill(0.97)} {...common} />];
  }
  if (p.shape === "cyl") {
    const r = p.s[0] / 2;
    const ry = r * SP;
    const [tx, ty] = P(p.c[0], b1, p.c[2]);
    const [bx, by] = P(p.c[0], a1, p.c[2]);
    const f = (v) => v.toFixed(2);
    return [
      <path
        key={`${key}s`}
        d={`M${f(tx - r)} ${f(ty)} L${f(bx - r)} ${f(by)} A${f(r)} ${f(ry)} 0 0 0 ${f(bx + r)} ${f(by)} L${f(tx + r)} ${f(ty)} Z`}
        fill={fill(0.84)}
        {...common}
      />,
      <ellipse key={`${key}t`} cx={f(tx)} cy={f(ty)} rx={f(r)} ry={f(ry)} fill={fill(1)} {...common} />,
    ];
  }
  // a box: its top and the two sides toward the eye
  const top = [
    [a0, b1, a2],
    [b0, b1, a2],
    [b0, b1, b2],
    [a0, b1, b2],
  ];
  const sx = [
    [b0, a1, a2],
    [b0, b1, a2],
    [b0, b1, b2],
    [b0, a1, b2],
  ];
  const sz = [
    [a0, a1, b2],
    [b0, a1, b2],
    [b0, b1, b2],
    [a0, b1, b2],
  ];
  // the walls' tops and ends are where the room is cut: dark, as a section
  const cut = isWall && !line;
  const wallEnd = (face) => cut && ((p.id === "wall-back" && face === "x") || (p.id === "wall-left" && face === "z"));
  const out = [];
  if (p.s[0] > 0.02 && p.s[1] > 0.02) out.push(<polygon key={`${key}z`} points={pts(sz)} fill={wallEnd("z") ? CUT : fill(0.93)} {...common} stroke={wallEnd("z") ? CUT : stroke} />);
  if (p.s[2] > 0.02 && p.s[1] > 0.02) out.push(<polygon key={`${key}x`} points={pts(sx)} fill={wallEnd("x") ? CUT : fill(0.8)} {...common} stroke={wallEnd("x") ? CUT : stroke} />);
  if (p.s[0] > 0.02 && p.s[2] > 0.02) out.push(<polygon key={`${key}y`} points={pts(top)} fill={cut ? CUT : fill(1)} {...common} stroke={cut ? CUT : stroke} />);
  return out;
}

function drawParts(parts, mode, prefix) {
  return inOrder(parts).flatMap((p, i) => shapesOf(p, mode, `${prefix}${i}`));
}

// the floor's boards, along the back wall (tiles: a grid of 12″ squares)
function Boards({ W, D, tile = false }) {
  const lines = [];
  const step = tile ? 12 : 5.5;
  const line = (a, b) => {
    const [x0, y0] = P(...a);
    const [x1, y1] = P(...b);
    lines.push(`M${x0.toFixed(2)} ${y0.toFixed(2)} L${x1.toFixed(2)} ${y1.toFixed(2)}`);
  };
  for (let z = step; z < D; z += step) line([-T, 0, z], [W, 0, z]);
  if (tile) for (let x = step; x < W; x += step) line([x, 0, -T], [x, 0, D]);
  return <path d={lines.join(" ")} stroke="#000" strokeOpacity="0.07" strokeWidth="0.6" vectorEffect="non-scaling-stroke" fill="none" />;
}

// ── the measurements ───────────────────────────────────────────────────
// a dimension: a line between two points with ticks, its words along it
function Dim({ from, to, label, tick, up = 0 }) {
  const [x0, y0] = P(...from);
  const [x1, y1] = P(...to);
  const [tx, ty] = P(...tick);
  const ox = tx - P(0, 0, 0)[0];
  const oy = ty - P(0, 0, 0)[1];
  let ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  if (ang > 90) ang -= 180;
  if (ang < -90) ang += 180;
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const f = (v) => v.toFixed(2);
  return (
    <g stroke={MARK} strokeWidth="0.9" vectorEffect="non-scaling-stroke">
      <path
        d={`M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)} M${f(x0 - ox)} ${f(y0 - oy)} L${f(x0 + ox)} ${f(y0 + oy)} M${f(x1 - ox)} ${f(y1 - oy)} L${f(x1 + ox)} ${f(y1 + oy)}`}
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
      <text
        x={f(mx)}
        y={f(my)}
        transform={`rotate(${ang.toFixed(2)} ${f(mx)} ${f(my)}) translate(0 ${up})`}
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="600"
        fill={MARK}
        stroke="#f4f4f4"
        strokeWidth="3"
        paintOrder="stroke"
        className="font-display"
      >
        {label}
      </text>
    </g>
  );
}

function Dims({ W, D, H }) {
  return (
    <>
      <Dim from={[0, H + 14, -T]} to={[W, H + 14, -T]} tick={[0, 3.5, 0]} label={feet(W)} up={-3.5} />
      <Dim from={[-T, H + 14, 0]} to={[-T, H + 14, D]} tick={[0, 3.5, 0]} label={feet(D)} up={-3.5} />
      <Dim from={[W + 13, 0, -T / 2]} to={[W + 13, H, -T / 2]} tick={[3.5, 0, 0]} label={feet(H)} up={-3.5} />
    </>
  );
}

const DASH = { fill: "rgb(203 165 113 / 0.12)", stroke: MARK, strokeWidth: 1, strokeDasharray: "4 3", vectorEffect: "non-scaling-stroke" };

// where the kitchen's cabinets go, dashed: on the back wall and on the floor
function KitchenMarks({ W }) {
  const wall = (x0, x1, y0, y1) => pts([[x0, y0, 0.2], [x1, y0, 0.2], [x1, y1, 0.2], [x0, y1, 0.2]]);
  const floor = (x0, x1, z0, z1) => pts([[x0, 0.2, z0], [x1, 0.2, z0], [x1, 0.2, z1], [x0, 0.2, z1]]);
  return (
    <g>
      <polygon points={floor(0, W, 0, 24)} {...DASH} />
      <polygon points={floor(64, 160, 76, 100)} {...DASH} />
      <polygon points={wall(0, 54, 0, 90)} {...DASH} />
      <polygon points={wall(54, W, 0, 34.5)} {...DASH} />
      <polygon points={wall(54, 105, 54, 90)} {...DASH} />
      <polygon points={wall(166, W, 56, 72.5)} {...DASH} />
    </g>
  );
}

// another room's, from what the shop builds in it: the pieces that touch
// joined into whole units (a run, an island, a row of wall cabinets), each
// marked once: what stands on the floor as its footprint, what hangs as its
// outline on its wall (the back one or the left one)
function marksOf(built) {
  const boxes = built
    .filter((p) => p.shape !== "sph" && p.shape !== "cyl")
    .map((p) => [p.c.map((c, k) => c - p.s[k] / 2), p.c.map((c, k) => c + p.s[k] / 2)]);
  const up = boxes.map((_, i) => i);
  const root = (i) => (up[i] === i ? i : (up[i] = root(up[i])));
  const tol = 1.5;
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const [a0, a1] = boxes[i];
      const [b0, b1] = boxes[j];
      if ([0, 1, 2].every((k) => a0[k] <= b1[k] + tol && b0[k] <= a1[k] + tol)) up[root(i)] = root(j);
    }
  const units = new Map();
  boxes.forEach(([lo, hi], i) => {
    const r = root(i);
    const u = units.get(r);
    units.set(r, u ? [lo.map((v, k) => Math.min(v, u[0][k])), hi.map((v, k) => Math.max(v, u[1][k]))] : [lo, hi]);
  });
  const floor = [];
  const walls = [];
  units.forEach(([[x0, y0, z0], [x1, y1, z1]]) => {
    if (y0 <= 6) floor.push(pts([[x0, 0.2, z0], [x1, 0.2, z0], [x1, 0.2, z1], [x0, 0.2, z1]]));
    else if (z0 <= tol) walls.push(pts([[x0, y0, 0.2], [x1, y0, 0.2], [x1, y1, 0.2], [x0, y1, 0.2]]));
    else if (x0 <= tol) walls.push(pts([[0.2, y0, z0], [0.2, y0, z1], [0.2, y1, z1], [0.2, y1, z0]]));
  });
  return { floor, walls };
}
function Marks({ marks }) {
  return (
    <g>
      {[...marks.floor, ...marks.walls].map((p, i) => (
        <polygon key={i} points={p} {...DASH} />
      ))}
    </g>
  );
}

// ── the drawing ────────────────────────────────────────────────────────
const PAD = 10;
function viewBox(W, D, H) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const x of [-T, W + 20])
    for (const y of [-7, H + 22])
      for (const z of [-T, D]) {
        const [X, Y] = P(x, y, z);
        x0 = Math.min(x0, X);
        x1 = Math.max(x1, X);
        y0 = Math.min(y0, Y);
        y1 = Math.max(y1, Y);
      }
  return `${(x0 - PAD).toFixed(1)} ${(y0 - PAD).toFixed(1)} ${(x1 - x0 + PAD * 2).toFixed(1)} ${(y1 - y0 + PAD * 2).toFixed(1)}`;
}
export default function ProcessDrawing({ phase = 0, room = null, className = "" }) {
  const key = ROOMS[room] ? room : "kitchen";
  const look = ROOMS[key];
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  // the room: slab, floor (its boards over it, under the walls), walls,
  // window; its size from the questions' room
  const { shell, W, D, H, view } = useMemo(() => {
    const scene = sceneOf({ room: key });
    const [, , , w, h, d] = scene.bounds;
    const tile = scene.parts.some((p) => p.id === "floor" && p.mat === "tile");
    return {
      W: w,
      D: d,
      H: h,
      view: viewBox(w, d, h),
      shell: inOrder(scene.parts.filter((p) => SHELL.test(p.id))).flatMap((p, i) =>
        p.id === "floor" ? [...shapesOf(p, "flat", `s${i}`), <Boards key="boards" W={w} D={d} tile={tile} />] : shapesOf(p, "flat", `s${i}`),
      ),
    };
  }, [key]);

  const layers = useMemo(() => {
    if (!ready) return null;
    const done = sceneOf({ room: key, style: look.style, finish: look.finish }).parts.filter((p) => !SHELL.test(p.id));
    const bare = sceneOf({ room: key }).parts.filter((p) => !SHELL.test(p.id) && !look.props.test(p.id) && !look.notBuilt.test(p.id));
    const drawn = done.filter((p) => !look.props.test(p.id));
    return {
      lines: drawParts(drawn, "line", "l"),
      built: drawParts(bare, "flat", "b"),
      done: drawParts(done, "flat", "d"),
      marks: key === "kitchen" ? null : marksOf(bare),
    };
  }, [ready, key, look]);

  const show = (k) => `pd-layer ${phase === k ? "pd-on" : ""}`;
  return (
    <svg viewBox={view} className={className} aria-hidden="true">
      {/* the slab's soft shadow on the table */}
      <defs>
        <filter id="pd-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <polygon
        points={pts([
          [-T, -7, -T],
          [W, -7, -T],
          [W, -7, D],
          [-T, -7, D],
        ])}
        transform="translate(3 9)"
        fill={INK}
        opacity="0.16"
        filter="url(#pd-soft)"
      />
      <g>{shell}</g>
      <g className={show(1)}>{key === "kitchen" ? <KitchenMarks W={W} /> : layers?.marks && <Marks marks={layers.marks} />}</g>
      {layers && (
        <>
          <g className={show(2)}>{layers.lines}</g>
          <g className={show(3)}>{layers.built}</g>
          <g className={show(4)}>{layers.done}</g>
        </>
      )}
      <g className={`pd-layer ${phase === 1 || phase === 2 ? "pd-on" : ""}`}>
        <Dims W={W} D={D} H={H} />
      </g>
    </svg>
  );
}
