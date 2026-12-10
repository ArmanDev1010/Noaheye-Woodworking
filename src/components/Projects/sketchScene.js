import { panelsOf } from "@/components/Start/panels";

// The Projects foot's drawing, worked out (12-10, round 5; the user: "a bit
// bigger and cooler… I dont want them just to be aligned together I want it
// to be interesting", from a sketch of big shapes and lines running across):
// a room drawn in true perspective as a draftsman would, the long wall of
// cabinets running back to a vanishing point behind the words, the near end
// and an island large and cut by the edges, the floor's lines and the
// construction lines running out of the vanishing point. Verticals stay
// vertical (the camera is level; the picture is shifted, as a drafting
// perspective is).
//
// sketchOf({ w, h, room, style }) gives the drawing for a box of w × h px as
// paths in px: { d, k (when it draws), fill (covers what's behind), o (its
// strength), sw (its width) }, back to front.

// cabinets in inches, as data/start.js's builds: x along the wall, y up, w,
// h, d; `z` is the front's distance from the wall (the depth if left out)
const base = (x, w, front, more = {}) => ({ x, y: 0, w, h: 34.5, d: 24, front, kick: true, ...more });
const upper = (x, w, front, more = {}) => ({ x, y: 54, w, h: 42, d: 12, front, ...more }); // to the ceiling
const tall = (x, w, front, more = {}) => ({ x, y: 0, w, h: 96, d: 24, front, kick: true, ...more });
const top = (x, w, y, d, more = {}) => ({ x: x - 0.75, y, w: w + 1.5, h: 1.5, d: d + 1, counter: true, ...more });

const KITCHEN = [
  { wall: "window", x: 110, w: 26, y: 50, h: 34 },
  { wall: "window", x: 381, w: 48, y: 46, h: 38 },
  tall(0, 24, "tall2", { hinge: "left" }),
  { x: 24, y: 0, w: 36, h: 70, d: 27, fill: "steel", front: "fridge" },
  { x: 24, y: 72, w: 36, h: 24, d: 24, front: "doors" },
  tall(60, 30, "tall2"),
  upper(90, 18, "door", { hinge: "left" }),
  upper(138, 24, "glass"),
  { x: 162, y: 62, w: 30, h: 18, d: 20, fill: "steel", front: "hood" },
  { x: 170, y: 80, w: 14, h: 20, d: 10, fill: "steel", front: "plain" },
  upper(192, 30, "doors"),
  upper(222, 30, "doors"),
  upper(252, 24, "door"),
  base(90, 18, "drawers3"),
  base(108, 30, "doors"),
  base(138, 24, "dw"),
  { x: 162, y: 0, w: 30, h: 36, d: 26, fill: "steel", front: "range" },
  base(192, 30, "drawers3"),
  base(222, 30, "drawers3"),
  base(252, 24, "door"),
  top(90, 72, 34.5, 24.75, { sink: { x: 112, w: 22 } }),
  top(192, 84, 34.5, 24.75),
  tall(276, 24, "tall2", { hinge: "left" }),
  tall(300, 24, "tall2"),
  upper(324, 30, "shelves2"),
  upper(354, 24, "door", { hinge: "left" }),
  upper(432, 24, "door"),
  upper(456, 24, "door"),
  base(324, 24, "drawers3"),
  base(348, 18, "door", { hinge: "left" }),
  base(366, 24, "dw"),
  base(390, 30, "doors"),
  base(420, 24, "drawers3"),
  base(444, 36, "doors"),
  top(324, 156, 34.5, 24.75, { sink: { x: 394, w: 22 } }),
  // the island, its drawers and doors turned to the room
  { x: 300, y: 0, w: 108, h: 34.5, d: 16, z: 82, front: "plain", kick: true },
  base(300, 24, "drawers3", { z: 106 }),
  base(324, 30, "doors", { z: 106 }),
  base(354, 30, "doors", { z: 106 }),
  base(384, 24, "drawers3", { z: 106 }),
  { x: 298.5, y: 0, w: 1.5, h: 34.5, d: 40, z: 106, front: "plain" },
  { x: 408, y: 0, w: 1.5, h: 34.5, d: 40, z: 106, front: "plain" },
  { x: 297.75, y: 34.5, w: 112.5, h: 1.5, d: 42, z: 107, counter: true },
];

const CLOSET = [
  tall(0, 30, "tall2", { hinge: "left" }),
  { x: 30, y: 0, w: 36, h: 40, d: 24, front: "drawers4", kick: true },
  { x: 30, y: 40, w: 36, h: 56, d: 24, front: "hang" },
  tall(66, 30, "shelves6"),
  { x: 96, y: 0, w: 36, h: 96, d: 24, front: "hang", kick: true },
  tall(132, 30, "tall2"),
  tall(162, 30, "tall2", { hinge: "left" }),
  { x: 192, y: 0, w: 48, h: 40, d: 24, front: "drawers4", kick: true },
  { x: 192, y: 40, w: 48, h: 56, d: 24, front: "shelves3" },
  tall(240, 30, "tall2"),
  tall(270, 30, "shelves6"),
  { x: 300, y: 0, w: 36, h: 96, d: 24, front: "hang", kick: true },
  { x: 336, y: 0, w: 36, h: 40, d: 24, front: "drawers4", kick: true },
  { x: 336, y: 40, w: 36, h: 56, d: 24, front: "hang" },
  tall(372, 30, "tall2", { hinge: "left" }),
  tall(402, 30, "tall2"),
  tall(432, 30, "shelves6"),
  tall(462, 30, "tall2", { hinge: "left" }),
  // a dresser island in the middle of the room
  { x: 296, y: 0, w: 96, h: 34.5, d: 22, z: 86, front: "plain", kick: true },
  { x: 296, y: 0, w: 32, h: 34.5, d: 22, z: 108, front: "drawers4", kick: true },
  { x: 328, y: 0, w: 32, h: 34.5, d: 22, z: 108, front: "drawers4", kick: true },
  { x: 360, y: 0, w: 32, h: 34.5, d: 22, z: 108, front: "drawers4", kick: true },
  { x: 295.25, y: 34.5, w: 97.5, h: 1.5, d: 45.5, z: 108.75, counter: true },
];

const VANITY = [
  { wall: "mirror", x: 26, w: 44, y: 44, h: 32 },
  { wall: "mirror", x: 134, w: 44, y: 44, h: 32 },
  { wall: "mirror", x: 246, w: 52, y: 40, h: 34 },
  { wall: "window", x: 400, w: 40, y: 48, h: 36 },
  { x: 0, y: 0, w: 18, h: 84, d: 14, front: "tall2", kick: true },
  { x: 18, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
  { x: 36, y: 12, w: 24, h: 21, d: 21, front: "drawer1" },
  { x: 60, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
  top(18, 60, 33, 21.25, { sink: { x: 36, w: 24 } }),
  { x: 78, y: 0, w: 30, h: 84, d: 14, front: "shelves6", kick: true },
  { x: 108, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
  { x: 126, y: 12, w: 24, h: 21, d: 21, front: "drawer1" },
  { x: 150, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
  top(108, 60, 33, 21.25, { sink: { x: 126, w: 24 } }),
  { x: 168, y: 0, w: 18, h: 84, d: 14, front: "tall2", kick: true },
  { x: 186, y: 0, w: 18, h: 84, d: 14, front: "tall2", kick: true },
  { x: 204, y: 0, w: 18, h: 30, d: 21, front: "drawers3", kick: true },
  { x: 222, y: 24, w: 36, h: 6, d: 21, front: "drawer1" },
  { x: 258, y: 24, w: 36, h: 6, d: 21, front: "drawer1" },
  { x: 294, y: 0, w: 18, h: 30, d: 21, front: "drawers3", kick: true },
  top(204, 108, 30, 21.25),
  { x: 312, y: 0, w: 30, h: 84, d: 14, front: "shelves6", kick: true },
  { x: 342, y: 0, w: 30, h: 84, d: 14, front: "tall2", kick: true },
  // a linen tower and a bench under the window
  { x: 372, y: 0, w: 24, h: 90, d: 18, front: "tall2", kick: true },
  { x: 398, y: 0, w: 44, h: 18, d: 18, front: "drawers2", kick: true },
  { x: 397.25, y: 18, w: 45.5, h: 1.5, d: 19, counter: true },
];

// each room: its parts, its ceiling, the near end of its run (it meets the
// right edge), and where the camera stands (level, at eye height, turned
// `yaw` degrees from facing the wall toward the left)
const SCENES = {
  kitchen: {
    parts: KITCHEN,
    ceil: 100,
    near: [480, 0, 24],
    eye: [610, 56, 236],
    yaw: 57,
    crosses: [
      [[300, 0, 106], [408, 0, 106], [408, 34.5, 106], [300, 34.5, 106]],
      [[324, 54, 12], [480, 54, 12], [480, 96, 12], [324, 96, 12]],
    ],
  },
  closet: {
    parts: CLOSET,
    ceil: 100,
    near: [492, 0, 24],
    eye: [620, 58, 240],
    yaw: 57,
    crosses: [
      [[296, 0, 108], [392, 0, 108], [392, 34.5, 108], [296, 34.5, 108]],
      [[372, 0, 24], [492, 0, 24], [492, 96, 24], [372, 96, 24]],
    ],
  },
  vanity: {
    parts: VANITY,
    ceil: 96,
    near: [442, 0, 18],
    eye: [560, 54, 216],
    yaw: 57,
    crosses: [[[204, 0, 21], [312, 0, 21], [312, 30, 21], [204, 30, 21]]],
  },
};

const RAD = Math.PI / 180;
const NEAR = 14; // nothing nearer the eye than this is drawn
const r1 = (n) => Math.round(n * 10) / 10;

// the camera for a box of w × h px: shifted so the run's near end is cut by
// the right edge, and as large as puts the vanishing point a sixth of the
// way in from the left, behind the words (2.3 to 3 times the height, so the
// room stays a room on any screen). A narrow box (a phone) shows the room
// lower down, under the words.
function cameraFor(scene, w, h) {
  const narrow = w / h < 1.2;
  const s = Math.sin(scene.yaw * RAD);
  const c = Math.cos(scene.yaw * RAD);
  const pos = scene.eye;
  const fw = [-s, 0, -c];
  const right = [c, 0, -s];
  const depth = (p) => (p[0] - pos[0]) * fw[0] + (p[2] - pos[2]) * fw[2];
  // on the picture for a lens of 1: across, up
  const unit = (p) => {
    const d = depth(p);
    return [((p[0] - pos[0]) * right[0] + (p[2] - pos[2]) * right[2]) / d, (p[1] - pos[1]) / d];
  };
  const kv = -c / s; // the vanishing point
  const kn = unit(scene.near)[0];
  const edge = narrow ? 1.12 : 1.1;
  const f = narrow ? h * 1.5 : Math.min(3 * h, Math.max(2.3 * h, ((edge - 0.16) * w) / (kn - kv)));
  const ox = edge * w - f * kn;
  const oy = (narrow ? 0.64 : 0.44) * h;
  const P = (p) => {
    const [X, Y] = unit(p);
    return [ox + f * X, oy - f * Y];
  };
  return { pos, depth, P, vp: [ox + f * kv, oy] };
}

// ---- paths ------------------------------------------------------------------------
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// a polygon cut at the near plane, projected
function polyPath(cam, pts) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const da = cam.depth(a) - NEAR;
    const db = cam.depth(b) - NEAR;
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) out.push(lerp3(a, b, da / (da - db)));
  }
  if (out.length < 3) return null;
  return out.map((p, i) => `${i ? "L" : "M"}${r1(cam.P(p)[0])} ${r1(cam.P(p)[1])}`).join("") + "Z";
}

// a line cut at the near plane, projected
function linePath(cam, a, b) {
  const da = cam.depth(a) - NEAR;
  const db = cam.depth(b) - NEAR;
  if (da < 0 && db < 0) return null;
  if (da < 0) a = lerp3(a, b, da / (da - db));
  else if (db < 0) b = lerp3(a, b, da / (da - db));
  const [x0, y0] = cam.P(a);
  const [x1, y1] = cam.P(b);
  return `M${r1(x0)} ${r1(y0)}L${r1(x1)} ${r1(y1)}`;
}

// ---- boxes ----------------------------------------------------------------------
const boxOf = (p) => {
  const z1 = p.z ?? p.d;
  return { x0: p.x, x1: p.x + p.w, y0: p.y, y1: p.y + p.h, z0: z1 - p.d, z1 };
};
const cornersOf = (b) => [
  [b.x0, b.y0, b.z0],
  [b.x1, b.y0, b.z0],
  [b.x1, b.y1, b.z0],
  [b.x0, b.y1, b.z0],
  [b.x0, b.y0, b.z1],
  [b.x1, b.y0, b.z1],
  [b.x1, b.y1, b.z1],
  [b.x0, b.y1, b.z1],
];
// a box's faces: the outward normal, the corners
const FACES = [
  [[0, 0, 1], (b) => [[b.x0, b.y0, b.z1], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]]],
  [[1, 0, 0], (b) => [[b.x1, b.y0, b.z1], [b.x1, b.y0, b.z0], [b.x1, b.y1, b.z0], [b.x1, b.y1, b.z1]]],
  [[-1, 0, 0], (b) => [[b.x0, b.y0, b.z0], [b.x0, b.y0, b.z1], [b.x0, b.y1, b.z1], [b.x0, b.y1, b.z0]]],
  [[0, 1, 0], (b) => [[b.x0, b.y1, b.z1], [b.x1, b.y1, b.z1], [b.x1, b.y1, b.z0], [b.x0, b.y1, b.z0]]],
  [[0, -1, 0], (b) => [[b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x1, b.y0, b.z1], [b.x0, b.y0, b.z1]]],
];
const facing = (eye, n, c) => n[0] * (eye[0] - c[0]) + n[1] * (eye[1] - c[1]) + n[2] * (eye[2] - c[2]) > 1e-6;

// the painter's order: two boxes apart along an axis, the one on the eye's
// side of the gap is drawn later (only pairs that meet on screen); the rest
// by distance, the farthest first (as the homepage's kitchen: Home/scene)
const AXES = [
  ["x0", "x1"],
  ["y0", "y1"],
  ["z0", "z1"],
];
function nearer(A, B, eye) {
  for (let i = 0; i < 3; i++) {
    const [lo, hi] = AXES[i];
    if (A[hi] <= B[lo] + 1e-6) {
      if (eye[i] >= B[lo]) return 1;
      if (eye[i] <= A[hi]) return -1;
    } else if (B[hi] <= A[lo] + 1e-6) {
      if (eye[i] >= A[lo]) return -1;
      if (eye[i] <= B[hi]) return 1;
    }
  }
  return 0;
}
function backToFront(cam, items) {
  const n = items.length;
  for (const it of items) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const q of cornersOf(it.b)) {
      const [u, v] = cam.P(q);
      x0 = Math.min(x0, u);
      x1 = Math.max(x1, u);
      y0 = Math.min(y0, v);
      y1 = Math.max(y1, v);
    }
    it.sb = [x0, y0, x1, y1];
    const c = [(it.b.x0 + it.b.x1) / 2, (it.b.y0 + it.b.y1) / 2, (it.b.z0 + it.b.z1) / 2];
    it.far = Math.hypot(c[0] - cam.pos[0], c[1] - cam.pos[1], c[2] - cam.pos[2]);
  }
  const after = Array.from({ length: n }, () => []);
  const need = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const A = items[i];
      const B = items[j];
      if (A.sb[2] < B.sb[0] || B.sb[2] < A.sb[0] || A.sb[3] < B.sb[1] || B.sb[3] < A.sb[1]) continue;
      const k = nearer(A.b, B.b, cam.pos);
      if (k > 0) {
        after[i].push(j);
        need[j]++;
      } else if (k < 0) {
        after[j].push(i);
        need[i]++;
      }
    }
  }
  const done = new Uint8Array(n);
  const order = [];
  for (let k = 0; k < n; k++) {
    let pick = -1;
    for (let i = 0; i < n; i++) if (!done[i] && need[i] === 0 && (pick < 0 || items[i].far > items[pick].far)) pick = i;
    if (pick < 0) for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || items[i].far > items[pick].far)) pick = i;
    done[pick] = 1;
    order.push(items[pick]);
    for (const j of after[pick]) need[j]--;
  }
  return order;
}

// ---- a cabinet's front, on its face (x along, y down from its top) ----------------------
function frontOf(p, b, style) {
  const lines = [];
  const polys = [];
  const kick = p.kick ? 4 : 0;
  const face = { x: p.x, y: -(p.y + p.h), w: p.w, h: p.h - kick };
  const rect = (x, y, w, h) => polys.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  const line = (x0, y0, x1, y1) => lines.push([[x0, y0], [x1, y1]]);
  if (kick) line(face.x, face.y + face.h, face.x + face.w, face.y + face.h);

  if (p.fill) {
    const { x, y, w, h } = face;
    if (p.front === "fridge") {
      const split = h * 0.62;
      line(x + w / 2, y, x + w / 2, y + split);
      line(x, y + split, x + w, y + split);
      line(x + w / 2 - 1.8, y + split - 22, x + w / 2 - 1.8, y + split - 4);
      line(x + w / 2 + 1.8, y + split - 22, x + w / 2 + 1.8, y + split - 4);
      line(x + w * 0.3, y + split + 3, x + w * 0.7, y + split + 3);
    } else if (p.front === "range") {
      line(x, y + 4.5, x + w, y + 4.5);
      line(x + 2, y + 7, x + w - 2, y + 7);
      rect(x + 3.5, y + 10, w - 7, h - 19);
    } else if (p.front === "hood") {
      line(x, y + h - 2.5, x + w, y + h - 2.5);
    }
  } else if (!p.counter && p.front !== "plain") {
    const open = ["shelves2", "shelves3", "shelves6", "hang"].includes(p.front);
    if (open) {
      const t = 0.75;
      const ix = face.x + t;
      const iy = face.y + t;
      const iw = face.w - t * 2;
      const ih = face.h - t * 2;
      rect(ix, iy, iw, ih);
      const count = { shelves2: 2, shelves3: 3, shelves6: 6, hang: 0 }[p.front];
      for (let k = 1; k < count; k++) line(ix, iy + (ih * k) / count, ix + iw, iy + (ih * k) / count);
      if (p.front === "hang") line(ix, iy + 3, ix + iw, iy + 3);
    } else {
      const gola = style === "gola";
      const shaker = style === "shaker";
      const isUpper = p.y >= 40;
      for (const pn of panelsOf(p, face)) {
        rect(pn.x, pn.y, pn.w, pn.h);
        const inset = Math.min(2.4, pn.w * 0.17, pn.h * 0.2);
        if (shaker && pn.h > 8) rect(pn.x + inset, pn.y + inset, pn.w - inset * 2, pn.h - inset * 2);
        if (pn.glass) {
          const g = Math.max(inset, 2);
          rect(pn.x + g, pn.y + g, pn.w - g * 2, pn.h - g * 2);
        }
        if (gola) {
          const ch = isUpper ? pn.y + pn.h - 1.3 : pn.y + 1.3;
          line(pn.x, ch, pn.x + pn.w, ch);
        } else if (pn.pull) {
          const q = pn.pull;
          if (q.o === "h") line(q.x, q.y, q.x + q.len, q.y);
          else line(q.x, q.y, q.x, q.y + q.len);
        }
      }
    }
  }
  const on = ([x, y]) => [x, -y, b.z1];
  return { polys: polys.map((q) => q.map(on)), lines: lines.map((q) => q.map(on)) };
}

// a ring on a level surface, as many points as it needs
const ring = (cx, y, cz, rad, n = 18) => Array.from({ length: n }, (_, i) => [cx + rad * Math.cos((i / n) * 2 * Math.PI), y, cz + rad * Math.sin((i / n) * 2 * Math.PI)]);

export function sketchOf({ w, h, room = "kitchen", style = "shaker" }) {
  const scene = SCENES[room] ?? SCENES.kitchen;
  const cam = cameraFor(scene, w, h);
  const out = [];
  const add = (d, k, more = {}) => d && out.push({ d, k, fill: false, o: 1, sw: 1.1, ...more });
  const far = -60000; // as good as forever
  const nearX = 1400;
  const ceil = scene.ceil;

  // the floor: lines along the wall every 2' out to 30', running back to
  // the vanishing point, and across it every 4' from where the room begins
  for (let z = 24; z <= 360; z += 24) add(linePath(cam, [far, 0, z], [nearX, 0, z]), 0, { o: 0.45, sw: 0.8 });
  for (let x = -336; x <= 1200; x += 48) add(linePath(cam, [x, 0, 0], [x, 0, 400]), 0, { o: 0.45, sw: 0.8 });
  // the wall's foot and head, running all the way back
  add(linePath(cam, [far, 0, 0], [nearX, 0, 0]), 1);
  add(linePath(cam, [far, ceil, 0], [nearX, ceil, 0]), 1);
  // construction lines out of the vanishing point, through the run's main
  // edges, past it to the right
  const [vx, vy] = cam.vp;
  const near = scene.near[0];
  for (const [y, z] of [
    [0, 24],
    [36, 25.75],
    [54, 12],
    [84, 12],
    [90, 24],
    [36, 107],
    [0, 106],
  ]) {
    // through the vanishing point and on to the left edge, as a draftsman's
    // lines run on past it
    const [ex, ey] = cam.P([near, y, z]);
    const t = (vx + w * 0.1) / Math.max(1, ex - vx);
    add(`M${r1(vx - (ex - vx) * t)} ${r1(vy - (ey - vy) * t)}L${r1(ex)} ${r1(ey)}`, 0, { o: 0.6, sw: 0.8 });
  }
  // the horizon, at the eye's height, across everything
  add(`M${r1(-w)} ${r1(vy)}L${r1(w * 2)} ${r1(vy)}`, 0, { o: 0.42, sw: 0.8 });

  // on the wall: windows and mirrors
  for (const p of scene.parts.filter((q) => q.wall)) {
    const { x, w: pw, y, h: ph } = p;
    const quad = (x0, y0, x1, y1, z = 0) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
    if (p.wall === "window") {
      add(polyPath(cam, quad(x - 1.5, y - 1.5, x + pw + 1.5, y + ph + 1.5)), 2, { fill: true });
      add(polyPath(cam, quad(x, y, x + pw, y + ph)), 2, { fill: true });
      add(linePath(cam, [x + pw / 2, y, 0], [x + pw / 2, y + ph, 0]), 2);
      add(linePath(cam, [x, y + ph * 0.55, 0], [x + pw, y + ph * 0.55, 0]), 2);
    } else {
      add(polyPath(cam, quad(x, y, x + pw, y + ph)), 2, { fill: true });
    }
  }

  // the cabinets, back to front, each drawing a moment after the one behind
  const items = scene.parts.filter((p) => !p.wall).map((p) => ({ p, b: boxOf(p) }));
  const order = backToFront(cam, items);
  const n = order.length;
  order.forEach(({ p, b }, i) => {
    const k = 3 + Math.round((i / Math.max(1, n - 1)) * 30);
    for (const [nrm, corners] of FACES) {
      const pts = corners(b);
      if (!facing(cam.pos, nrm, pts[0])) continue;
      add(polyPath(cam, pts), k, { fill: true });
    }
    if (!facing(cam.pos, [0, 0, 1], [b.x0, b.y0, b.z1])) return;
    const fr = frontOf(p, b, style);
    for (const q of fr.polys) add(polyPath(cam, q), k, { fill: true });
    for (const [a, c] of fr.lines) add(linePath(cam, a, c), k);
    // on top: a sink, a range's burners
    if (p.sink && cam.pos[1] > b.y1) {
      const s = p.sink;
      add(polyPath(cam, [[s.x, b.y1, b.z1 - 3], [s.x + s.w, b.y1, b.z1 - 3], [s.x + s.w, b.y1, b.z0 + 5], [s.x, b.y1, b.z0 + 5]]), k, { fill: true });
    }
    if (p.front === "range" && cam.pos[1] > b.y1) {
      for (const [fx, fz] of [[0.28, 0.32], [0.72, 0.32], [0.28, 0.7], [0.72, 0.7]]) {
        add(polyPath(cam, ring(b.x0 + p.w * fx, b.y1, b.z0 + p.d * fz, 3.6)), k, { fill: true });
      }
    }
  });

  // corner to corner across the nearest faces, as a draftsman finds a
  // face's middle in perspective: drawn over everything, last
  for (const q of scene.crosses ?? []) {
    add(linePath(cam, q[0], q[2]), 36, { o: 0.45, sw: 0.8 });
    add(linePath(cam, q[1], q[3]), 36, { o: 0.45, sw: 0.8 });
  }
  return out;
}
