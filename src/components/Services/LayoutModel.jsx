import { useMemo } from "react";
import { feet } from "@/data/roomLayouts";

// A room's layout (data/roomLayouts.js) as a model: an axonometric
// drawing, flat like the Process section's,
// seen from the room's open corner with the two far walls standing (their
// tops cut dark, as a section is drawn) and the near ones cut down to a
// low curb, so the cabinets read at a glance. Drawn from the layout's own
// data (his planner's walls, sizes and heights), with the room's width and
// depth measured along its two near edges as a drawing is dimensioned. Its
// cabinets come in one after another, then the measurements draw
// themselves (`.lm-part`, `.lm-dim`, globals.css), once it's in view.
// First made for the planner's start picker (12-18, reverted the same day);
// since 12-20 the room pages' layouts (Services/Layouts).

const YAW = Math.PI / 4;
const PITCH = 0.58;
const CY = Math.cos(YAW);
const SY = Math.sin(YAW);
const CP = Math.cos(PITCH);
const SP = Math.sin(PITCH);
// toward the eye: the faces seen are +x, +y, +z
const DIR = [SY * CP, SP, CY * CP];
const P = (x, y, z) => [x * CY - z * SY, x * SY * SP - y * CP + z * CY * SP];

const ISL = 1000;
const T = 4.5; // a wall's thickness
const WALL_H = 96;
const CURB = 5;
// the near walls are cut away like a section: what hangs on them goes, and
// what stands is cut at this height (its cut drawn dark)
const CUT_AT = 44;

const C = {
  floor: "#efe8dc",
  wall: "#ffffff",
  cut: "#3a2e25",
  wood: "#d9c19a",
  inside: "#c9ae84",
  top: "#f6f4ef",
  steel: "#c5c9cc",
  dark: "#4a4542",
  glass: "#cfdee3",
  door: "#e3dbcf",
  white: "#f7f7f5",
};

// his rows, top to bottom (planner TYPES), for the fronts' lines
const ROWS = {
  base4: [["d", 6], ["d"], ["d"], ["d"]],
  base3: [["d", 6], ["d"], ["d"]],
  base2: [["d"], ["d"]],
  ddoor: [["d", 6], ["D"]],
  door: [["D"]],
  sink: [["D"]],
  sinkA: [["D"]],
  wall: [["D"]],
  wfridge: [["D"]],
  tall: [["D"], ["D", 52]],
  tall1: [["D"]],
  vsink: [["d", 6], ["D"]],
  vdraw: [["d"], ["d"], ["d"]],
  vfloat: [["d"], ["d"]],
  vlinen: [["D"], ["D"]],
  vtoilet: [["D"]],
};
const OPEN = { wopen: 2, bopen: 1, cshelf: 5 };
const STEEL = new Set(["fridge", "range", "dw", "hood", "oven", "micro"]);
const BASE = new Set(["base4", "base3", "base2", "ddoor", "door", "sink", "sinkA", "dw", "vsink", "vdraw", "bopen", "trash", "base3p", "bmicro"]);
const LEGS = (c) => (c.legs ?? (c.elev > 0 || STEEL.has(c.type) || c.type === "mirror" || c.type === "vtoilet" ? 0 : c.H > 40 || BASE.has(c.type) || c.type.startsWith("v") ? 4 : 0));

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex, k) {
  return `#${rgb(hex)
    .map((c) => Math.max(0, Math.min(255, Math.round(c * k))).toString(16).padStart(2, "0"))
    .join("")}`;
}

// a side's frame in the plan: where it starts, along it, into the room
function frame(l, wall) {
  if (wall >= ISL) {
    const s = (l.islands ?? []).find((q) => q.slot === Math.floor((wall - ISL) / 2));
    if (!s) return null;
    const d0 = { x: Math.cos(s.ang), y: Math.sin(s.ang) };
    const n0 = { x: -d0.y, y: d0.x };
    return (wall - ISL) % 2
      ? { A: { x: s.cx + (d0.x * s.L) / 2, y: s.cy + (d0.y * s.L) / 2 }, d: { x: -d0.x, y: -d0.y }, n: { x: -n0.x, y: -n0.y } }
      : { A: { x: s.cx - (d0.x * s.L) / 2, y: s.cy - (d0.y * s.L) / 2 }, d: d0, n: n0 };
  }
  const pts = [
    { x: 0, y: 0 },
    { x: l.w, y: 0 },
    { x: l.w, y: l.d },
    { x: 0, y: l.d },
  ];
  const A = pts[wall];
  const B = pts[(wall + 1) % 4];
  const L = Math.hypot(B.x - A.x, B.y - A.y);
  const d = { x: (B.x - A.x) / L, y: (B.y - A.y) / L };
  return { A, d, n: { x: -d.y, y: d.x } };
}

// a stretch of a side, `depth` into the room, as a plan box
function footprint(l, wall, x, W, D) {
  const f = frame(l, wall);
  if (!f) return null;
  const xs = [];
  const zs = [];
  for (const [u, v] of [
    [x, 0],
    [x + W, 0],
    [x, D],
    [x + W, D],
  ]) {
    xs.push(f.A.x + f.d.x * u + f.n.x * v);
    zs.push(f.A.y + f.d.y * u + f.n.y * v);
  }
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), n: f.n };
}

// the painter's order: two boxes whose pictures overlap, the one on the far
// side of a plane between them first; the rest by depth
function inOrder(boxes) {
  const n = boxes.length;
  const depth = boxes.map((b) => [0, 1, 2].reduce((s, k) => s + ((b.lo[k] + b.hi[k]) / 2) * DIR[k], 0));
  const scr = boxes.map((b) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const x of [b.lo[0], b.hi[0]])
      for (const y of [b.lo[1], b.hi[1]])
        for (const z of [b.lo[2], b.hi[2]]) {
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
        if (boxes[i].hi[k] <= boxes[j].lo[k] + e) first = i;
        else if (boxes[j].hi[k] <= boxes[i].lo[k] + e) first = j;
      }
      if (first < 0) first = depth[i] <= depth[j] ? i : j;
      const then = first === i ? j : i;
      after[first].push(then);
      waits[then]++;
    }
  const out = [];
  const done = new Array(n).fill(false);
  for (let left = n; left > 0; left--) {
    let pick = -1;
    for (let i = 0; i < n; i++) if (!done[i] && waits[i] === 0 && (pick < 0 || depth[i] < depth[pick])) pick = i;
    if (pick < 0) for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || depth[i] < depth[pick])) pick = i;
    done[pick] = true;
    out.push(boxes[pick]);
    for (const j of after[pick]) waits[j]--;
  }
  return out;
}

// the room as boxes (x across, y up, z toward the eye), mirrored when the
// busier side wall is the right one, so it's a far wall
function boxesOf(l, kind) {
  const count = (w) => l.cabs.filter((c) => c.wall === w).length;
  const flip = count(1) > count(3);
  const open = new Set(l.open ?? []);
  const fx = (x) => (flip ? l.w - x : x);
  const box = (x0, x1, y0, y1, z0, z1, rest) => ({ lo: [Math.min(fx(x0), fx(x1)), y0, z0], hi: [Math.max(fx(x0), fx(x1)), y1, z1], ...rest });
  const out = [];
  const leftWall = flip ? 1 : 3;

  out.push(box(-T, l.w + T, -3, 0, -T, l.d + T, { fill: C.floor, role: "floor" }));

  // the far walls stand, the near ones are a curb (open sides: nothing)
  const ops = l.openings ?? [];
  const doorsOn = (w) => ops.filter((o) => o.wall === w && o.kind === "door");
  for (const w of [0, 1, 2, 3]) {
    if (open.has(w)) continue;
    const far = w === 0 || w === leftWall;
    const H = far ? WALL_H : CURB;
    const len = w % 2 ? l.d : l.w;
    // stretches between this wall's doors (the curbs only: a far wall keeps its door drawn on it)
    const cuts = far ? [] : doorsOn(w).map((o) => [o.x, o.x + o.W]).sort((a, b) => a[0] - b[0]);
    let from = -T;
    const spans = [];
    for (const [a, b] of cuts) {
      spans.push([from, a]);
      from = b;
    }
    spans.push([from, len + T]);
    for (const [a, b] of spans) {
      if (b - a < 0.5) continue;
      const f = frame(l, w);
      const p0 = { x: f.A.x + f.d.x * a - f.n.x * T, y: f.A.y + f.d.y * a - f.n.y * T };
      const p1 = { x: f.A.x + f.d.x * b, y: f.A.y + f.d.y * b };
      out.push(box(Math.min(p0.x, p1.x), Math.max(p0.x, p1.x), 0, H, Math.min(p0.y, p1.y), Math.max(p0.y, p1.y), { fill: C.wall, role: "wall" }));
    }
  }
  // windows and doors on the far walls, drawn on their faces
  for (const o of ops) {
    if (!(o.wall === 0 || o.wall === leftWall) || open.has(o.wall)) continue;
    const fp = footprint(l, o.wall, o.x, o.W, 0.6);
    out.push(box(fp.x0, fp.x1, o.sill, o.sill + o.H, fp.z0, fp.z1, { fill: o.kind === "window" ? C.glass : C.door, role: o.kind }));
  }

  // cabinets, appliances, mirrors
  const near = (w) => w === 2 || w === (flip ? 3 : 1);
  for (const c of l.cabs) {
    const fp = footprint(l, c.wall, c.x, c.W, c.D);
    if (!fp) continue;
    const cut = near(c.wall) && c.elev + c.H > CUT_AT;
    if (cut && c.elev >= CUT_AT - 4) continue;
    const legs = LEGS(c);
    const fill = STEEL.has(c.type) ? C.steel : c.type === "mirror" ? C.glass : C.wood;
    // which face is its front (only the ones facing the eye get lines)
    const n = { x: flip ? -fp.n.x : fp.n.x, z: fp.n.y };
    const face = n.z > 0.5 ? "z" : n.x > 0.5 ? "x" : null;
    out.push(box(fp.x0, fp.x1, c.elev + legs, cut ? CUT_AT : c.elev + c.H, fp.z0, fp.z1, { fill, role: "part", c: cut ? null : c, face, legs, cut }));
    if (c.type === "range") out.push(box(fp.x0 + 1, fp.x1 - 1, c.elev + c.H, c.elev + c.H + 0.4, fp.z0 + 1, fp.z1 - 1, { fill: C.dark, role: "part", lid: true }));
  }

  // counters over the base runs (kitchens, laundry rooms, vanities), the
  // range and anything tall breaking them
  if (kind === "kitchen" || kind === "laundry" || kind === "vanity") {
    const sides = [...new Set(l.cabs.map((c) => c.wall))];
    for (const w of sides) {
      const run = l.cabs
        .filter((c) => c.wall === w && BASE.has(c.type) && !c.elev && c.H >= 30)
        .sort((a, b) => a.x - b.x);
      let cur = null;
      const flush = () => {
        if (!cur) return;
        const fp = footprint(l, w, cur.x0, cur.x1 - cur.x0, cur.D + 1);
        out.push(box(fp.x0, fp.x1, cur.H, cur.H + 1.5, fp.z0, fp.z1, { fill: C.top, role: "part", top: true }));
        cur = null;
      };
      for (const c of run) {
        if (cur && c.x <= cur.x1 + 0.5 && c.H === cur.H) {
          cur.x1 = c.x + c.W;
          cur.D = Math.max(cur.D, c.D);
        } else {
          flush();
          cur = { x0: c.x, x1: c.x + c.W, D: c.D, H: c.H };
        }
      }
      flush();
    }
  }
  for (const t of l.tops ?? []) {
    const fp = footprint(l, t.wall, t.x, t.W, t.D ?? 25);
    out.push(box(fp.x0, fp.x1, t.at, t.at + 1.25, fp.z0, fp.z1, { fill: C.top, role: "part", top: true }));
  }
  // what isn't ours but shows what the room is for: a washer and a dryer
  for (const g of l.gaps ?? []) {
    const each = (g.W - 2) / 2;
    for (const k of [0, 1]) {
      const fp = footprint(l, g.wall, g.x + k * (each + 2), each, 28);
      const n = { x: flip ? -fp.n.x : fp.n.x, z: fp.n.y };
      out.push(box(fp.x0, fp.x1, 0, 38, fp.z0, fp.z1, { fill: C.white, role: "part", washer: true, face: n.z > 0.5 ? "z" : n.x > 0.5 ? "x" : null }));
    }
  }
  return { boxes: out, flip };
}

// the three faces seen, and the lines on a front
function draw(b, sx) {
  const [x0, y0, z0] = b.lo;
  const [x1, y1, z1] = b.hi;
  const pt = (x, y, z) => {
    const [X, Y] = P(x, y, z);
    return `${(X * sx).toFixed(1)},${Y.toFixed(1)}`;
  };
  const poly = (list) => list.map((p) => pt(...p)).join(" ");
  const wall = b.role === "wall";
  const topFill = wall || b.cut ? C.cut : shade(b.fill, 1.03);
  const stroke = wall ? "#cfc7bb" : shade(b.fill, b.fill === C.glass ? 0.8 : 0.7);
  const faces = [
    { k: "t", d: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], f: topFill },
    { k: "x", d: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], f: shade(b.fill, wall ? 0.93 : 0.84) },
    { k: "z", d: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], f: shade(b.fill, wall ? 0.98 : 0.94) },
  ].map((face) => ({ ...face, pts: poly(face.d) }));
  const lines = [];
  // a front's rows and doors, from his rows; open shelves; appliances' lines
  const c = b.c;
  if (c && b.face && !b.lid) {
    const onX = b.face === "x";
    // u along the front (0..1 from its left as seen), v up (0..1)
    const at = (u, v) => {
      const y = y0 + (y1 - y0) * v;
      return onX ? pt(x1, y, z1 - (z1 - z0) * u) : pt(x0 + (x1 - x0) * u, y, z1);
    };
    const seg = (u0, v0, u1, v1) => lines.push(`M${at(u0, v0)}L${at(u1, v1)}`);
    const H = y1 - y0;
    const doors2 = c.W >= 21;
    if (ROWS[c.type]) {
      const rows = ROWS[c.type];
      const fixed = rows.reduce((s, r) => s + (r[1] ?? 0), 0);
      const autos = rows.filter((r) => r[1] == null).length;
      const each = autos ? Math.max(0, H - fixed) / autos : 0;
      let v = 1;
      rows.forEach((r, i) => {
        const h = (r[1] ?? each) / H;
        if (r[0] === "D" && doors2) seg(0.5, v, 0.5, v - h);
        v -= h;
        if (i < rows.length - 1) seg(0, v, 1, v);
      });
    } else if (OPEN[c.type]) {
      for (let i = 1; i <= OPEN[c.type]; i++) seg(0.04, i / (OPEN[c.type] + 1), 0.96, i / (OPEN[c.type] + 1));
    } else if (c.type === "cdrw") {
      for (const v of [0.12, 0.24, 0.36, 0.48]) seg(0, v, 1, v);
      seg(0.04, 0.72, 0.96, 0.72);
    } else if (c.type === "cdbl") {
      seg(0, 0.94, 1, 0.94);
      seg(0.06, 0.86, 0.94, 0.86);
      seg(0.06, 0.46, 0.94, 0.46);
    } else if (c.type === "clong") {
      seg(0, 0.94, 1, 0.94);
      seg(0.06, 0.86, 0.94, 0.86);
    } else if (c.type === "fridge") {
      seg(0.5, 1, 0.5, 0.32);
      seg(0, 0.32, 1, 0.32);
    } else if (c.type === "range") {
      seg(0, 0.82, 1, 0.82);
      seg(0.08, 0.7, 0.92, 0.7);
    } else if (c.type === "dw") {
      seg(0, 0.88, 1, 0.88);
    }
  }
  if (b.washer && b.face) {
    const onX = b.face === "x";
    const r = 0.3;
    const ring = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const u = 0.5 + Math.cos(a) * r;
      const v = 0.5 + Math.sin(a) * r * ((x1 - x0 || z1 - z0) / (y1 - y0));
      const y = y0 + (y1 - y0) * v;
      ring.push(onX ? pt(x1, y, z1 - (z1 - z0) * u) : pt(x0 + (x1 - x0) * u, y, z1));
    }
    lines.push(`M${ring.join("L")}Z`);
  }
  return { faces, stroke, lines };
}

// The room's width and depth, measured outside its near edges (the boxes'
// space: the near side wall is always at x = w, the near wall at z = d):
// a line with an architect's slash at each end, extension lines back to
// the corners, the figure over its middle, turned to lie along it.
const GAP = 15; // from the wall's outer face to the line
function dimsOf(l, sx) {
  const pt = (x, y, z) => {
    const [X, Y] = P(x, y, z);
    return [X * sx, Y];
  };
  const path = (pts) => pts.map(([X, Y], k) => `${k ? "L" : "M"}${X.toFixed(1)},${Y.toFixed(1)}`).join("");
  const angle = ([ax, ay], [bx, by]) => {
    let a = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    if (a > 90) a -= 180;
    if (a < -90) a += 180;
    return +a.toFixed(2);
  };
  const fs = Math.max(9, (l.w + l.d) * 0.038);
  const out = [];
  // across: x from 0 to w, in front of the near wall
  {
    const z = l.d + T + GAP;
    const a = pt(0, 0, z);
    const b = pt(l.w, 0, z);
    const ext = [pt(0, 0, l.d + T + 3), pt(0, 0, z + 4), pt(l.w, 0, l.d + T + 3), pt(l.w, 0, z + 4)];
    const tick = (x) => [pt(x - 2.6, 0, z + 2.6), pt(x + 2.6, 0, z - 2.6)];
    const at = pt(l.w / 2, 0, z + fs * 0.95);
    out.push({ d: path([a, b]) + path([ext[0], ext[1]]) + path([ext[2], ext[3]]) + path(tick(0)) + path(tick(l.w)), text: feet(l.w), at, rot: angle(a, b), pts: [a, b, ...ext, at] });
  }
  // into the room: z from 0 to d, beside the near side wall
  {
    const x = l.w + T + GAP;
    const a = pt(x, 0, 0);
    const b = pt(x, 0, l.d);
    const ext = [pt(l.w + T + 3, 0, 0), pt(x + 4, 0, 0), pt(l.w + T + 3, 0, l.d), pt(x + 4, 0, l.d)];
    const tick = (z) => [pt(x - 2.6, 0, z + 2.6), pt(x + 2.6, 0, z - 2.6)];
    const at = pt(x + fs * 0.95, 0, l.d / 2);
    out.push({ d: path([a, b]) + path([ext[0], ext[1]]) + path([ext[2], ext[3]]) + path(tick(0)) + path(tick(l.d)), text: feet(l.d), at, rot: angle(a, b), pts: [a, b, ...ext, at] });
  }
  return { dims: out, fs: +fs.toFixed(2) };
}

export function modelOf(l, kind, { dims: withDims = false } = {}) {
  const { boxes, flip } = boxesOf(l, kind);
  const sx = flip ? -1 : 1;
  const order = inOrder(boxes);
  let i = 0;
  const parts = order.map((b) => {
    const d = draw(b, sx);
    return { ...d, part: b.role === "part", i: b.role === "part" ? i++ : 0, role: b.role };
  });
  const dims = withDims ? dimsOf(l, sx) : { dims: [], fs: 0 };
  // the picture's box (the measurements' figures with room round them)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const take = (X, Y, r = 0) => {
    x0 = Math.min(x0, X - r);
    x1 = Math.max(x1, X + r);
    y0 = Math.min(y0, Y - r);
    y1 = Math.max(y1, Y + r);
  };
  for (const p of parts)
    for (const f of p.faces)
      for (const q of f.d) {
        const [X, Y] = P(...q);
        take(X * sx, Y);
      }
  for (const d of dims.dims) for (const [X, Y] of d.pts) take(X, Y, dims.fs * 1.4);
  const pad = 6;
  return {
    parts,
    count: i,
    dims: dims.dims,
    fs: dims.fs,
    view: [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].map((v) => +v.toFixed(1)).join(" "),
  };
}

// `dims`: the room's measurements along its near edges. --n (its parts'
// count) tells the measurements when its cabinets are in.
export default function LayoutModel({ layout, kind, dims = false, className = "" }) {
  const m = useMemo(() => modelOf(layout, kind, { dims }), [layout, kind, dims]);
  return (
    <svg
      viewBox={m.view}
      preserveAspectRatio="xMidYMid meet"
      className={`pointer-events-none ${className}`}
      style={{ "--n": m.count }}
      aria-hidden="true"
    >
      {m.parts.map((p, k) => (
        <g key={k} className={p.part ? "lm-part" : undefined} style={p.part ? { "--i": p.i } : undefined}>
          {p.faces.map((f) => (
            <polygon
              key={f.k}
              points={f.pts}
              fill={f.f}
              stroke={p.stroke}
              strokeWidth="0.7"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {p.lines.length > 0 && <path d={p.lines.join("")} fill="none" stroke={p.stroke} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />}
        </g>
      ))}
      {m.dims.map((d, k) => (
        <g key={`dim${k}`} className="lm-dim" style={{ "--k": k }}>
          <path d={d.d} pathLength="1" fill="none" stroke="#8a6236" strokeWidth="0.75" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <text
            transform={`translate(${d.at[0].toFixed(1)} ${d.at[1].toFixed(1)}) rotate(${d.rot})`}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={m.fs}
            fill="#8a6236"
            className="font-display font-semibold"
            style={{ letterSpacing: "0.06em" }}
          >
            {d.text}
          </text>
        </g>
      ))}
    </svg>
  );
}
