// The homepage hero's scene (12-05, round 4; the user: "a full background
// with animations… very very creative", "we can do 3d but I also want to see
// real images… from those it can turn into a real image from our projects",
// "the animations dont make it take a while… like LeTara or Vista", "people
// can see the progress"): one of his kitchens made in front of you the way
// his shop makes it, and then it's his photo of it. Since 12-10 the white
// and charcoal one with the island (the user: "Pick the best photo from
// there and lets replace the Hero photo with that").
//
//   DRAWN      on the dark, a fine line drawing of it draws itself, box by
//              box, with its dimensions as a shop drawing gives them
//   CUT        a router's bright point runs round each part, the part is
//              there behind it in birch plywood, and the parts close in
//   BUILT      the fronts go on (white wall cabinets, charcoal drawers),
//              the stone comes down, the pendants come on over the island
//   INSTALLED  the photo comes up through it: the same kitchen, from the
//              same place, as he photographed it in the client's home
//
// It lands on the photo because it's seen through the photo's own camera:
// PHOTO's position, direction, roll and lens were solved, with the kitchen's
// sizes (kitchen.js), from edges and corners read off the photo (12-10: the
// island, the counters, the wall cabinets' seams, the hood, the window, the
// pendants; lines within 1-3 px of 4032). While it's being made the camera
// comes in to that place from further back, keeping the kitchen's middle in
// view, and it arrives as the photo does. Two canvases: the kitchen
// (drawScene; the player fades it out over the photo) and the lines over it
// (drawLines: the drawing, its dimensions, the cuts), the ones the photo
// shows staying a moment over it before they go.

import { BACK, CABINETS, CEILING, COUNTERS, FRONTS, ISLAND_STONE, OUT, PENDANTS, SIZE, SPLASHES, TRIM, WINDOW_PANE, box } from "./kitchen";

// ---- the photo and its camera ---------------------------------------------------
// `src` is his photo (an iPhone's main lens, 4032 x 3024), colors turned to
// sRGB and its location data taken out (12-10). A different photo needs the
// camera and kitchen.js solved again.
export const PHOTO = {
  src: "/images/jobs/white-charcoal-kitchen.jpg",
  width: 4032,
  height: 3024,
  // what a cropped frame keeps in view (photo px): beside the words, the
  // island and the wall behind it; behind them (a phone, a tablet), the
  // island's end, the hood and the pendants
  focus: { beside: [2150, 1450], behind: [2100, 1350] },
  // the camera (scene inches, degrees; roll turns the picture about the
  // lens's axis) and its lens (photo px: the focal length and where the
  // lens's axis meets the photo)
  pos: [-41.92, 50.89, 138.49],
  yaw: -53.93,
  pitch: 8.664,
  roll: -3.988,
  f: 2793.5,
  ox: 1897.9,
  oy: 1508.4,
};

// How the photo covers a box of `w` x `h` (CSS px), kept on `focus`: the
// scale and the offset from photo px to the box's px, and the CSS
// object-position that puts an <img> (object-fit: cover) the same way.
export function cover(w, h, focus) {
  const s = Math.max(w / PHOTO.width, h / PHOTO.height);
  const spareX = w - PHOTO.width * s;
  const spareY = h - PHOTO.height * s;
  const x = clamp(w / 2 - focus[0] * s, spareX, 0);
  const y = clamp(h / 2 - focus[1] * s, spareY, 0);
  return { s, x, y, position: `${spareX ? (x / spareX) * 100 : 50}% ${spareY ? (y / spareY) * 100 : 50}%` };
}

// ---- a little maths ---------------------------------------------------------------
const RAD = Math.PI / 180;
function clamp(v, a = 0, b = 1) {
  return Math.min(b, Math.max(a, v));
}
const lerp = (a, b, k) => a + (b - a) * k;
const span = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (k) => k * k * (3 - 2 * k);
const out3 = (k) => 1 - (1 - k) ** 3;
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const rgba = (c, a = 1) => `rgba(${Math.round(clamp(c[0], 0, 255))},${Math.round(clamp(c[1], 0, 255))},${Math.round(clamp(c[2], 0, 255))},${clamp(a)})`;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const scaled = (v, k) => v.map((x) => x * k);
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

// ---- the palette (the materials as the photo has them) -----------------------------
const C = {
  deep: [10, 8, 6],
  dark: [24, 19, 15],
  line: [203, 165, 113], // the site's oak, for the drawing
  paper: [255, 255, 255], // the drawing over the photo, white as the words
  hot: [255, 232, 196], // the cut
  birch: [214, 186, 146],
  ply: [150, 116, 78], // a plywood edge's layers
  band: [40, 37, 36], // a box's edges once its fronts go on
  white: [201, 199, 195],
  charcoal: [52, 55, 59],
  hood: [56, 57, 60],
  liner: [92, 93, 94],
  range: [30, 30, 33],
  grate: [16, 16, 18],
  fridge: [13, 14, 17],
  marble: [180, 177, 172],
  vein: [112, 113, 120],
  channel: [14, 14, 16],
  wall: [160, 162, 165],
  floor: [140, 117, 96],
  ceiling: [150, 151, 153],
  glass: [214, 222, 226],
  frame: [226, 226, 224],
  crystal: [196, 199, 202],
  glow: [255, 222, 176],
};
const LOOKS = {
  white: C.white,
  charcoal: C.charcoal,
  hood: C.hood,
  liner: C.liner,
  range: C.range,
  grate: C.grate,
  fridge: C.fridge,
  marble: C.marble,
  channel: C.channel,
  window: C.frame,
  crystal: C.crystal,
};

// ---- the timeline (t, 0-1) --------------------------------------------------------
const WIRES_SPREAD = 0.16;
const CUT_AT = 0.15;
const CUT_SPREAD = 0.17;
const BAND = [0.4, 0.52];
const ROOM = [0.34, 0.56];
const SPLASH_IN = [0.38, 0.47];
const TRIM_IN = [0.4, 0.48];
const COUNTER_IN = [0.42, 0.5];
const ISLAND_IN = [0.47, 0.55];
const FRONTS_AT = 0.38;
const FRONTS_SPREAD = 0.13;
const LIGHTS = [0.5, 0.58];
const MOVE_END = 0.62;
export const PHOTO_AT = 0.6;
const PHOTO_IN = [PHOTO_AT, 0.8];

// how much of the photo shows over the kitchen
export const photoAt = (t) => smooth(span(t, PHOTO_IN[0], PHOTO_IN[1]));
// the picture's zoom, settling as the photo comes (both canvases and the
// photo together, so they stay on each other)
export const zoomAt = (t, calm) => 1 + (calm ? 0.02 : 0.05) * (1 - out3(span(t, 0.45, 1)));

// ---- the camera --------------------------------------------------------------------
// It starts back, up and to the right of the photo's place and comes in,
// keeping the kitchen's middle (MIDDLE: over the island, toward the hood) at
// `place.aim` (fractions of the picture: clear of the words), then where the
// photo has it.
const MIDDLE = [100, 46, 60];
const FROM = (() => {
  const sy = Math.sin(PHOTO.yaw * RAD);
  const cy = Math.cos(PHOTO.yaw * RAD);
  const back = [sy, 0, cy]; // level, away from where it looks
  const right = [cy, 0, -sy];
  return [0, 1, 2].map((i) => 46 * back[i] + 18 * right[i] + (i === 1 ? 12 : 0));
})();

function lens(place) {
  return { f: PHOTO.f * place.s, ox: place.x + PHOTO.ox * place.s, oy: place.y + PHOTO.oy * place.s };
}

function camera({ pos, yaw, pitch, roll }, L) {
  const cy = Math.cos(yaw * RAD);
  const sy = Math.sin(yaw * RAD);
  const cp = Math.cos(pitch * RAD);
  const sp = Math.sin(pitch * RAD);
  const cr = Math.cos(roll * RAD);
  const sr = Math.sin(roll * RAD);
  const fw = [-sy * cp, -sp, -cy * cp];
  const right = [cy, 0, -sy];
  const up = [-sy * sp, cp, -cy * sp];
  const P = (x, y, z) => {
    const dx = x - pos[0];
    const dy = y - pos[1];
    const dz = z - pos[2];
    const depth = Math.max(1, dx * fw[0] + dy * fw[1] + dz * fw[2]);
    const k = L.f / depth;
    const X = (dx * right[0] + dz * right[2]) * k;
    const Y = (dx * up[0] + dy * up[1] + dz * up[2]) * k;
    return [L.ox + X * cr + Y * sr, L.oy + X * sr - Y * cr, depth];
  };
  return { pos, fw, P };
}

// the direction that shows `target` `du`, `dv` photo px from the lens's axis
// (the offsets turned back by the roll first)
function aim(pos, target, du, dv) {
  const cr = Math.cos(PHOTO.roll * RAD);
  const sr = Math.sin(PHOTO.roll * RAD);
  const X = du * cr + dv * sr;
  const Y = -du * sr + dv * cr;
  const d = [target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]];
  return [Math.atan2(-d[0], -d[2]) / RAD + Math.atan(X / PHOTO.f) / RAD, Math.atan2(-d[1], Math.hypot(d[0], d[2])) / RAD - Math.atan(Y / PHOTO.f) / RAD];
}
const PHOTO_CAM = camera(PHOTO, { f: PHOTO.f, ox: PHOTO.ox, oy: PHOTO.oy });
const MIDDLE_IN_PHOTO = PHOTO_CAM.P(...MIDDLE);
// what aim() misses by at the photo's place (it's exact only near the axis),
// taken off in full by the time the camera arrives
const AIM_FIX = (() => {
  const [yaw, pitch] = aim(PHOTO.pos, MIDDLE, MIDDLE_IN_PHOTO[0] - PHOTO.ox, MIDDLE_IN_PHOTO[1] - PHOTO.oy);
  return [PHOTO.yaw - yaw, PHOTO.pitch - pitch];
})();

function poseAt(t, place, view, calm) {
  const k = inOut(span(t, 0, MOVE_END));
  if (k >= 1) return PHOTO;
  const reach = calm ? 0.3 : 1;
  const pos = PHOTO.pos.map((v, i) => v + FROM[i] * reach * (1 - k));
  // where it starts, in photo px
  const cu = (view.width * place.aim[0] - place.x) / place.s;
  const cv = (view.height * place.aim[1] - place.y) / place.s;
  const su = lerp(cu, MIDDLE_IN_PHOTO[0], k);
  const sv = lerp(cv, MIDDLE_IN_PHOTO[1], k);
  const [yaw, pitch] = aim(pos, MIDDLE, su - PHOTO.ox, sv - PHOTO.oy);
  return { pos, yaw: yaw + AIM_FIX[0] * k, pitch: pitch + AIM_FIX[1] * k, roll: PHOTO.roll };
}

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
// the same as seen from the box's own front (facing n): its back four, then
// its front four, each from the bottom left
function cornersFacing(b, n) {
  if (n[0] < 0)
    return [
      [b.x1, b.y0, b.z0],
      [b.x1, b.y0, b.z1],
      [b.x1, b.y1, b.z1],
      [b.x1, b.y1, b.z0],
      [b.x0, b.y0, b.z0],
      [b.x0, b.y0, b.z1],
      [b.x0, b.y1, b.z1],
      [b.x0, b.y1, b.z0],
    ];
  if (n[2] < 0)
    return [
      [b.x0, b.y0, b.z1],
      [b.x1, b.y0, b.z1],
      [b.x1, b.y1, b.z1],
      [b.x0, b.y1, b.z1],
      [b.x0, b.y0, b.z0],
      [b.x1, b.y0, b.z0],
      [b.x1, b.y1, b.z0],
      [b.x0, b.y1, b.z0],
    ];
  return cornersOf(b);
}

// ---- faces and light ----------------------------------------------------------------
// A box's faces: the outward normal, and the corners in order u0v0, u1v0,
// u1v1, u0v1 (u along the face's width, v up it, or into it for a top).
const FACES = [
  [[0, 0, 1], (b) => [[b.x0, b.y0, b.z1], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]]],
  [[1, 0, 0], (b) => [[b.x1, b.y0, b.z1], [b.x1, b.y0, b.z0], [b.x1, b.y1, b.z0], [b.x1, b.y1, b.z1]]],
  [[0, 1, 0], (b) => [[b.x0, b.y1, b.z1], [b.x1, b.y1, b.z1], [b.x1, b.y1, b.z0], [b.x0, b.y1, b.z0]]],
  [[-1, 0, 0], (b) => [[b.x0, b.y0, b.z0], [b.x0, b.y0, b.z1], [b.x0, b.y1, b.z1], [b.x0, b.y1, b.z0]]],
  [[0, -1, 0], (b) => [[b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x1, b.y0, b.z1], [b.x0, b.y0, b.z1]]],
  [[0, 0, -1], (b) => [[b.x1, b.y0, b.z0], [b.x0, b.y0, b.z0], [b.x0, b.y1, b.z0], [b.x1, b.y1, b.z0]]],
];
// the light as the photo has it: daylight and the ceiling's lights, from
// above and from the window wall, so the tops are the brightest, the left
// wall's fronts next, the faces turned to the camera from the back wall a
// little darker
const LIGHT = (() => {
  const v = [-0.35, 0.8, 0.5];
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
})();
const lit = (n) => 0.52 + 0.48 * Math.max(0, dot(n, LIGHT));
const FRONT_LIT = lit([0, 0, 1]);
const shade = (c, n) => c.map((v) => v * (lit(n) / FRONT_LIT));

const facing = (G, n, c) => dot(n, [G.pos[0] - c[0], G.pos[1] - c[1], G.pos[2] - c[2]]) > 0;
const sameDir = (a, b) => a && b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
// a point on a face, `a` of the way across it and `b` up it
const at = (c, a, b) => [0, 1, 2].map((i) => c[0][i] + a * (c[1][i] - c[0][i]) + b * (c[3][i] - c[0][i]));
const moved = (b, [dx, dy, dz]) => box(b.x0 + dx, b.x1 + dx, b.y0 + dy, b.y1 + dy, b.z0 + dz, b.z1 + dz);
const centre = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2];
const away = (G, b) => {
  const c = centre(b);
  return Math.hypot(c[0] - G.pos[0], c[1] - G.pos[1], c[2] - G.pos[2]);
};
const lengthOf = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

function outline(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
const segment = (ctx, a, b) => {
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
};

// ---- what's in front of what ------------------------------------------------------
// The painter's order for boxes in an L and an island: two boxes apart along
// an axis, with the eye on one's side of the gap, that one can hide the
// other and not the other way round, so the other is drawn first. Pairs
// that overlap on screen are ordered so; the rest (and any pair that
// touches nothing, a part still closing in) by distance, the farthest first.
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

function backToFront(G, items) {
  const n = items.length;
  for (const it of items) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const q of cornersOf(it.b)) {
      const [u, v] = G.P(...q);
      if (u < x0) x0 = u;
      if (u > x1) x1 = u;
      if (v < y0) y0 = v;
      if (v > y1) y1 = v;
    }
    it.sb = [x0, y0, x1, y1];
    it.far = away(G, it.b);
  }
  const after = Array.from({ length: n }, () => []);
  const need = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const A = items[i];
    for (let j = i + 1; j < n; j++) {
      const B = items[j];
      if (A.sb[2] < B.sb[0] || B.sb[2] < A.sb[0] || A.sb[3] < B.sb[1] || B.sb[3] < A.sb[1]) continue;
      const r = nearer(A.b, B.b, G.pos);
      if (r > 0) {
        after[i].push(j);
        need[j]++;
      } else if (r < 0) {
        after[j].push(i);
        need[i]++;
      }
    }
  }
  // the farthest of those with nothing left behind them; a loop (rare) is
  // broken at its farthest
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

// ---- a box, face by face --------------------------------------------------------------
// `look` names its material; `color` overrides it (the plywood as it warms,
// cools and darkens); `n` is a front's face (where its finish shows).
function drawBox(G, b, look, alpha, extra = {}) {
  if (alpha <= 0.002) return;
  for (const face of FACES) {
    const [n, cornersFn] = face;
    const c = cornersFn(b);
    if (!facing(G, n, c[0])) continue;
    const pts = c.map((p) => G.P(...p));
    const color = extra.color ?? LOOKS[look];
    G.ctx.fillStyle = rgba(shade(color, n), alpha);
    outline(G.ctx, pts);
    G.ctx.fill();
    paintDetail(G, face, c, pts, b, look, alpha, extra);
  }
}

function paintDetail(G, face, c, pts, b, look, alpha, extra) {
  const [n] = face;
  const isFront = sameDir(n, extra.n);
  if (look === "ply") plyEdge(G, c, pts, alpha, extra.edge ?? 1);
  else if ((look === "white" || look === "charcoal") && isFront) soft(G, c, pts, alpha, look === "white" ? 0.06 : 0.05);
  else if (look === "fridge" && isFront) gloss(G, c, pts, alpha);
  else if (look === "marble") veins(G, face, c, pts, b, alpha);
  else if (look === "window" && n[0] < 0) pane(G, alpha);
}

// a plywood edge: its layers, as fine lines along it, where it's wide
// enough on screen to show them
function plyEdge(G, c, pts, alpha, k) {
  const lu = lengthOf(c[0], c[1]);
  const lv = lengthOf(c[0], c[3]);
  const thinU = lu <= 1;
  if (!(thinU || lv <= 1) || Math.max(lu, lv) < 3) return;
  const across = thinU ? Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) : Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
  if (across < 3) return;
  const { ctx } = G;
  ctx.beginPath();
  for (const f of [0.22, 0.42, 0.62, 0.82]) {
    if (thinU) segment(ctx, G.P(...at(c, f, 0)), G.P(...at(c, f, 1)));
    else segment(ctx, G.P(...at(c, 0, f)), G.P(...at(c, 1, f)));
  }
  ctx.strokeStyle = rgba(C.ply, 0.55 * alpha * k);
  ctx.lineWidth = Math.min(1, across / 9);
  ctx.stroke();
}

// lighter at the top, as matte paint catches a ceiling
function soft(G, c, pts, alpha, k) {
  const { ctx } = G;
  const top = G.P(...at(c, 0.5, 1));
  const bottom = G.P(...at(c, 0.5, 0));
  const g = ctx.createLinearGradient(top[0], top[1], bottom[0], bottom[1]);
  g.addColorStop(0, `rgba(255,248,238,${k * alpha})`);
  g.addColorStop(1, "rgba(255,248,238,0)");
  ctx.fillStyle = g;
  outline(ctx, pts);
  ctx.fill();
}

// the fridge's black glass: the room's light lying across it, brighter at
// the top and toward the window
function gloss(G, c, pts, alpha) {
  const { ctx } = G;
  const a = G.P(...at(c, 0, 1));
  const z = G.P(...at(c, 1, 0));
  const g = ctx.createLinearGradient(a[0], a[1], z[0], z[1]);
  g.addColorStop(0, `rgba(190,200,214,${0.14 * alpha})`);
  g.addColorStop(0.45, `rgba(190,200,214,${0.04 * alpha})`);
  g.addColorStop(1, "rgba(190,200,214,0)");
  ctx.fillStyle = g;
  outline(ctx, pts);
  ctx.fill();
}

// White stone with gray veins wandering across it: each face its own, the
// same every frame (seeded by where the face is).
const VEINS = new Map();
function veinsOf(key, w, h) {
  if (VEINS.has(key)) return VEINS.get(key);
  let seed = 7;
  for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
  const rand = rng(seed);
  const count = Math.round(clamp((w * h) / 420, 1, 10));
  const set = Array.from({ length: count }, () => {
    let x = rand() * w;
    let y = rand() * h;
    let angle = (rand() < 0.5 ? 1 : -1) * (0.5 + rand() * 0.8) + (rand() < 0.5 ? 0 : Math.PI);
    const pts = [[x, y]];
    const steps = 8 + Math.floor(rand() * 18);
    for (let i = 0; i < steps; i++) {
      angle += (rand() - 0.5) * 0.8;
      x += Math.cos(angle) * 3;
      y += Math.sin(angle) * 3;
      pts.push([x, y]);
    }
    return { pts, w: 0.5 + rand() * 1.1, o: 0.3 + rand() * 0.5 };
  });
  VEINS.set(key, set);
  return set;
}

function veins(G, face, c, pts, b, alpha) {
  const w = lengthOf(c[0], c[1]);
  const h = lengthOf(c[0], c[3]);
  if (w < 5 || h < 5) return;
  const { ctx } = G;
  const set = veinsOf(`${face[0].join()}|${Math.round(b.x0)},${Math.round(b.y0)},${Math.round(b.z0)}`, w, h);
  const scale = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) / w;
  ctx.save();
  outline(ctx, pts);
  ctx.clip();
  for (const v of set) {
    ctx.beginPath();
    v.pts.forEach(([x, y], i) => {
      const p = G.P(...at(c, x / w, y / h));
      if (i) ctx.lineTo(p[0], p[1]);
      else ctx.moveTo(p[0], p[1]);
    });
    ctx.strokeStyle = rgba(C.vein, 0.08 * v.o * alpha);
    ctx.lineWidth = Math.max(1.2, 1.2 * v.w * scale);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.vein, 0.5 * v.o * alpha);
    ctx.lineWidth = Math.max(0.5, 0.18 * v.w * scale);
    ctx.stroke();
  }
  ctx.restore();
}

// the window's glass, the slider's middle and the grilles, on its face
function pane(G, alpha) {
  const { ctx } = G;
  const x = WINDOW_PANE.frame.x0;
  const { glass, stiles, bars } = WINDOW_PANE;
  const rect = (y0, y1, z0, z1) =>
    outline(
      ctx,
      [
        [x, y0, z0],
        [x, y0, z1],
        [x, y1, z1],
        [x, y1, z0],
      ].map((p) => G.P(...p)),
    );
  rect(glass.y[0], glass.y[1], glass.z[0], glass.z[1]);
  ctx.fillStyle = rgba(C.glass, alpha);
  ctx.fill();
  ctx.fillStyle = rgba(C.frame, alpha);
  for (const z of stiles) {
    rect(glass.y[0], glass.y[1], z - 1.3, z + 1.3);
    ctx.fill();
  }
  ctx.beginPath();
  for (const y of bars.y) segment(ctx, G.P(x, y, glass.z[0]), G.P(x, y, glass.z[1]));
  for (const z of bars.z) segment(ctx, G.P(x, glass.y[0], z), G.P(x, glass.y[1], z));
  ctx.strokeStyle = rgba(C.frame, alpha);
  ctx.lineWidth = Math.max(1, G.unit * 0.7);
  ctx.stroke();
}

// ---- the passes -----------------------------------------------------------------------
// When a part of a cabinet is cut, and where it is at `t`: it waits, cut,
// where `from` puts it, then closes in.
function partAt(c, p, j, t, calm) {
  const s = CUT_AT + c.turn * CUT_SPREAD + j * 0.011;
  const close = inOut(span(t, s + 0.035, s + 0.1));
  const reach = calm ? 0.4 : 1;
  return { s, close, b: moved(p.box, p.from.map((v) => v * reach * (1 - close))) };
}

// A base cabinet's box, once its fronts and the stone are all on, doesn't
// show at all (its fronts before it, the stone over it, its neighbours, the
// waterfalls and the range at the ends): from then it isn't drawn.
const HIDDEN_FROM = new Map(
  CABINETS.filter((c) => c.kind === "base").map((c) => [c, Math.max(BAND[1], FRONTS_AT + (c.turn + 0.05) * FRONTS_SPREAD + 0.07, c.run === "island" ? ISLAND_IN[1] : COUNTER_IN[1])]),
);

function carcassParts(t, calm) {
  const parts = [];
  const band = smooth(span(t, BAND[0], BAND[1]));
  for (const c of CABINETS) {
    if (t >= (HIDDEN_FROM.get(c) ?? 2)) continue;
    c.panels.forEach((p, j) => {
      const { s, b } = partAt(c, p, j, t, calm);
      if (t <= s) return;
      const heat = 1 - span(t, s + 0.03, s + 0.09);
      const color = mix(mix(C.birch, C.hot, heat * 0.45), C.band, band);
      parts.push({ b, look: "ply", alpha: smooth(span(t, s + 0.006, s + 0.035)), extra: { color, edge: 1 - band } });
    });
  }
  return parts;
}

// the cuts: a bright line run round the part's broad face, and its point
function drawCuts(G, t, calm) {
  const { ctx } = G;
  for (const c of CABINETS) {
    c.panels.forEach((p, j) => {
      const { s, b } = partAt(c, p, j, t, calm);
      if (t <= s || t >= s + 0.075) return;
      const cut = span(t, s, s + 0.04);
      const fade = 1 - span(t, s + 0.04, s + 0.075);
      // its broad face, the one turned to the camera
      const dims = [b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0];
      const thin = dims.indexOf(Math.min(...dims));
      const [one, other] = [
        [FACES[1], FACES[3]],
        [FACES[2], FACES[4]],
        [FACES[0], FACES[5]],
      ][thin];
      const face = facing(G, one[0], one[1](b)[0]) ? one : other;
      const corners = face[1](b).map((q) => G.P(...q));
      const lengths = corners.map((q, i) => Math.hypot(corners[(i + 1) % 4][0] - q[0], corners[(i + 1) % 4][1] - q[1]));
      let left = cut * lengths.reduce((a, v) => a + v, 0);
      ctx.beginPath();
      ctx.moveTo(corners[0][0], corners[0][1]);
      let head = corners[0];
      for (let i = 0; i < 4 && left > 0; i++) {
        const a = corners[i];
        const z = corners[(i + 1) % 4];
        const k = Math.min(1, left / lengths[i]);
        head = [lerp(a[0], z[0], k), lerp(a[1], z[1], k)];
        ctx.lineTo(head[0], head[1]);
        left -= lengths[i];
      }
      ctx.strokeStyle = rgba(C.line, 0.35 * fade);
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = rgba(C.hot, 0.95 * fade);
      ctx.lineWidth = 1.3;
      ctx.stroke();
      if (cut < 1) {
        const r = 9;
        const g = ctx.createRadialGradient(head[0], head[1], 0, head[0], head[1], r);
        g.addColorStop(0, "rgba(255,246,228,1)");
        g.addColorStop(0.25, "rgba(255,226,180,0.8)");
        g.addColorStop(1, "rgba(255,200,140,0)");
        ctx.fillStyle = g;
        ctx.fillRect(head[0] - r, head[1] - r, 2 * r, 2 * r);
      }
    });
  }
}

// ---- the drawing ----------------------------------------------------------------------
// Each box's edges, growing out from its front corner, and each front's
// outline; the stone, the hood.
const EDGES = [
  [[4, 5], [4, 7], [4, 0]],
  [[5, 6], [5, 1], [7, 6], [7, 3], [0, 1], [0, 3]],
  [[6, 2], [1, 2], [3, 2]],
];
const HOOD = TRIM.find((p) => p.look === "hood").box;
const WIRES = [
  ...CABINETS.map((c) => ({ b: c.b, n: c.run === "island" ? [0, 0, 1] : OUT[c.run], at: c.turn * WIRES_SPREAD, hidden: true })),
  ...COUNTERS.map((b, i) => ({ b, n: i === 2 ? OUT.back : OUT.left, at: 0.08 + i * 0.01, hidden: true })),
  ...ISLAND_STONE.map((b, i) => ({ b, n: [0, 0, 1], at: 0.125 + i * 0.01, hidden: true })),
  { b: HOOD, n: OUT.left, at: 0.1, hidden: true },
  ...FRONTS.map((f) => ({ b: f.box, n: f.n, at: 0.05 + f.turn * WIRES_SPREAD })),
];

// The outlines the finished kitchen shows, as segments: the fronts' and the
// stone's (the island's top and ends, the run's counter edge and its
// waterfall), each cut where something stands in front of it from the
// photo's place (worked out once). `sure`: read off the photo, so it stays
// over it a moment.
const ISL = SIZE.island;
const STONE_EDGES = (() => {
  const { x0, x1, z0, z1, top, slab } = ISL;
  const under = top - slab;
  const [r0] = SIZE.run;
  const front = COUNTERS[0];
  const p = (x, y, z) => [x, y, z];
  return [
    [p(x0, top, z0), p(x1, top, z0)],
    [p(x1, top, z0), p(x1, top, z1)],
    [p(x1, top, z1), p(x0, top, z1)],
    [p(x0, top, z1), p(x0, top, z0)],
    [p(x0, 0, z0), p(x0, top, z0)],
    [p(x0, 0, z1), p(x0, top, z1)],
    [p(x0, 0, z0), p(x0, 0, z1)],
    [p(x0 + slab, 0, z1), p(x0 + slab, under, z1)],
    [p(x0 + slab, under, z1), p(x1 - slab, under, z1)],
    [p(x1 - slab, under, z1), p(x1 - slab, 0, z1)],
    [p(x1, 0, z1), p(x1, top, z1)],
    [p(r0, front.y1, front.z1), p(front.x1, front.y1, front.z1)],
    [p(r0, front.y0, front.z1), p(front.x1, front.y0, front.z1)],
    [p(r0, 0, front.z1), p(r0, front.y1, front.z1)],
    [p(r0 + slab, 0, front.z1), p(r0 + slab, front.y0, front.z1)],
  ];
})();

// what can stand in front of an edge: the boxes whole (a front lies on its
// box), the stone, the hood, the range, the fridge, the pendants
const BLOCKERS = [
  ...CABINETS.map((c) => c.b),
  ...TRIM.filter((p) => p.look !== "channel").map((p) => p.box),
  ...COUNTERS,
  ...ISLAND_STONE,
  ...PENDANTS.map((p) => box(p.x - 1.2, p.x + 1.2, p.crystal[0], p.cap[1], p.z - 1.2, p.z + 1.2)),
];
// does the line from the eye to `q` pass through the box [x0, x1, y0, y1,
// z0, z1] before it gets there (its last quarter inch aside: `q` is on a
// box's face)
const BLOCKING = BLOCKERS.map((b) => [b.x0, b.x1, b.y0, b.y1, b.z0, b.z1]);
function slab(e, d, lo, hi, range) {
  if (Math.abs(d) < 1e-9) return e >= lo && e <= hi;
  let a = (lo - e) / d;
  let z = (hi - e) / d;
  if (a > z) [a, z] = [z, a];
  if (a > range[0]) range[0] = a;
  if (z < range[1]) range[1] = z;
  return range[0] <= range[1];
}
function blocked(q) {
  const [ex, ey, ez] = PHOTO.pos;
  const dx = q[0] - ex;
  const dy = q[1] - ey;
  const dz = q[2] - ez;
  const end = 1 - 0.25 / Math.hypot(dx, dy, dz);
  const range = [0, 0];
  for (const b of BLOCKING) {
    range[0] = 0;
    range[1] = end;
    if (slab(ex, dx, b[0], b[1], range) && slab(ey, dy, b[2], b[3], range) && slab(ez, dz, b[4], b[5], range)) return true;
  }
  return false;
}
function visibleRuns([a, z]) {
  const steps = Math.max(2, Math.ceil(lengthOf(a, z) / 2));
  const runs = [];
  let start = null;
  let last = null;
  for (let i = 0; i <= steps; i++) {
    const q = [lerp(a[0], z[0], i / steps), lerp(a[1], z[1], i / steps), lerp(a[2], z[2], i / steps)];
    const seen = !blocked(q);
    if (seen) {
      start ??= q;
      last = q;
    } else if (start) {
      runs.push([start, last]);
      start = null;
    }
  }
  if (start && last !== start) runs.push([start, last]);
  return runs;
}
const OUTLINES = [
  ...FRONTS.flatMap((f) => {
    const c = cornersFacing(f.box, f.n);
    return [
      [c[4], c[5]],
      [c[5], c[6]],
      [c[6], c[7]],
      [c[7], c[4]],
    ].map((s) => ({ s, sure: !!f.sure }));
  }),
  ...STONE_EDGES.map((s) => ({ s, sure: true })),
];
// worked out a few at a time on the drawing's first frames (all of it at
// once is a moment's work: not for one frame), the rest at once if it's
// wanted sooner
const seen = [];
let seenNext = 0;
function see(count) {
  for (const end = Math.min(OUTLINES.length, seenNext + count); seenNext < end; seenNext++) {
    const { s, sure } = OUTLINES[seenNext];
    for (const r of visibleRuns(s)) seen.push({ s: r, sure });
  }
}
const SEEN = () => {
  see(Infinity);
  return seen;
};

// how strong the drawing is at `t`: drawn, quieter as the kitchen is built,
// over the photo a moment as it comes, then gone; the boxes' edges (which
// the finished kitchen hides) gone before the photo comes, the outlines
// from seen through to only what shows as the kitchen fills in
const wiresAlpha = (t) => {
  if (t < PHOTO_AT) return lerp(0.9, 0.22, smooth(span(t, 0.36, 0.54)));
  return lerp(0.22, 0.6, smooth(span(t, PHOTO_AT, 0.68))) * (1 - smooth(span(t, 0.7, 0.9)));
};
const hiddenAlpha = (t) => 1 - smooth(span(t, 0.48, 0.58));
const throughAlpha = (t) => 1 - smooth(span(t, 0.42, 0.52));
const unsureAlpha = (t) => 1 - smooth(span(t, 0.56, 0.62));

function drawWires(G, t) {
  const alpha = wiresAlpha(t);
  if (alpha <= 0) return;
  const { ctx } = G;
  const color = mix(C.line, C.paper, photoAt(t));
  const pass = (a, fn) => {
    if (a <= 0.002) return;
    ctx.beginPath();
    fn();
    ctx.strokeStyle = rgba(color, a);
    ctx.lineWidth = 1;
    ctx.stroke();
  };
  // the boxes, as a drawing has them, the edges behind too
  pass(alpha * hiddenAlpha(t), () => {
    for (const w of WIRES) if (w.hidden) wire(G, w, t);
  });
  // the fronts' outlines, seen through, then only where they show
  const through = throughAlpha(t);
  pass(alpha * through, () => {
    for (const w of WIRES) if (!w.hidden) wire(G, w, t);
  });
  if (through >= 1) return;
  const draw = (sure) => () => {
    for (const { s, sure: isSure } of SEEN()) if (isSure === sure) segment(ctx, G.P(...s[0]), G.P(...s[1]));
  };
  pass(alpha * (1 - through), draw(true));
  pass(alpha * (1 - through) * unsureAlpha(t), draw(false));
}

// one wire, as far as it's drawn at `t`, added to the current path
function wire(G, w, t) {
  const { ctx } = G;
  const p = out3(span(t, w.at, w.at + 0.09));
  if (p <= 0) return;
  const c = cornersFacing(w.b, w.n).map((q) => G.P(...q));
  if (!w.hidden) {
    // its outline, from the bottom left both ways
    const k1 = clamp(p * 2);
    const k2 = clamp(p * 2 - 1);
    for (const [a, z, k] of [
      [4, 5, k1],
      [4, 7, k1],
      [5, 6, k2],
      [7, 6, k2],
    ])
      segment(ctx, c[a], [lerp(c[a][0], c[z][0], k), lerp(c[a][1], c[z][1], k)]);
    return;
  }
  EDGES.forEach((stage, i) => {
    const k = clamp(p * 3 - i);
    if (k <= 0) return;
    for (const [a, z] of stage) segment(ctx, c[a], [lerp(c[a][0], c[z][0], k), lerp(c[a][1], c[z][1], k)]);
  });
}

// The drawing's dimensions, as a shop drawing gives them: the island's
// length along the floor past its overhang, its height at its near end, the
// run along the left wall on the floor in front of it. `ext`: where each
// extension line starts, at the work.
const DIMS = [
  {
    a: [ISL.x0, 0, ISL.z1 + 9],
    b: [ISL.x1, 0, ISL.z1 + 9],
    ext: [
      [ISL.x0, 0, ISL.z1 + 1],
      [ISL.x1, 0, ISL.z1 + 1],
    ],
    label: "9' 7½\"",
  },
  {
    a: [ISL.x0 - 7, 0, ISL.z1],
    b: [ISL.x0 - 7, ISL.top, ISL.z1],
    ext: [
      [ISL.x0 - 1, 0, ISL.z1],
      [ISL.x0 - 1, ISL.top, ISL.z1],
    ],
    label: "36½\"",
  },
  {
    a: [SIZE.run[0], 0, 34],
    b: [SIZE.run[1], 0, 34],
    ext: [
      [SIZE.run[0], 0, 26.5],
      [SIZE.run[1] - 25.5, 0, 26.5],
    ],
    label: "19' 1⅞\"",
  },
];

function drawDims(G, t) {
  const alpha = span(t, 0.06, 0.12) * (1 - smooth(span(t, 0.34, 0.46)));
  if (alpha <= 0) return;
  const { ctx } = G;
  const p = out3(span(t, 0.06, 0.2));
  ctx.save();
  ctx.strokeStyle = rgba(C.line, 0.7 * alpha);
  ctx.fillStyle = rgba(C.line, 0.95 * alpha * span(t, 0.12, 0.2));
  ctx.lineWidth = 1;
  for (const d of DIMS) {
    const A = G.P(...d.a);
    const B = G.P(...d.b);
    const mid = [lerp(A[0], B[0], 0.5), lerp(A[1], B[1], 0.5)];
    const a = [lerp(mid[0], A[0], p), lerp(mid[1], A[1], p)];
    const b = [lerp(mid[0], B[0], p), lerp(mid[1], B[1], p)];
    ctx.beginPath();
    segment(ctx, a, b);
    // the extension lines, from the work out to the dimension line
    for (const [i, end] of [
      [0, A],
      [1, B],
    ]) {
      const F = G.P(...d.ext[i]);
      segment(ctx, F, [lerp(F[0], end[0], p), lerp(F[1], end[1], p)]);
    }
    // the ticks, short slashes across the ends
    const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
    for (const q of [a, b]) {
      const r = 4.5;
      const k = ang + Math.PI / 4;
      segment(ctx, [q[0] - Math.cos(k) * r, q[1] - Math.sin(k) * r], [q[0] + Math.cos(k) * r, q[1] + Math.sin(k) * r]);
    }
    ctx.stroke();
    // the figure, along the line, upright
    let rot = ang;
    if (rot > Math.PI / 2) rot -= Math.PI;
    if (rot < -Math.PI / 2) rot += Math.PI;
    ctx.save();
    ctx.translate(mid[0], mid[1]);
    ctx.rotate(rot);
    ctx.font = `600 11px ${G.fonts.display}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "1.5px";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(d.label, 0, -6);
    ctx.restore();
  }
  ctx.restore();
}

// the floor's faint grid while it's a drawing
function drawGrid(G, t) {
  const alpha = span(t, 0, 0.1) * (1 - span(t, 0.3, 0.5));
  if (alpha <= 0) return;
  const { ctx } = G;
  ctx.beginPath();
  for (let x = -12; x <= BACK; x += 12) segment(ctx, G.P(x, 0, 0), G.P(x, 0, 144));
  for (let z = 0; z <= 144; z += 12) segment(ctx, G.P(-12, 0, z), G.P(BACK, 0, z));
  ctx.strokeStyle = rgba(C.line, 0.12 * alpha);
  ctx.lineWidth = 1;
  ctx.stroke();
}

// ---- the room -------------------------------------------------------------------------
// The room comes up round the kitchen as it's finished, in the photo's
// tones (the oak floor, the pale walls and ceiling), so the photo arrives
// on what's already there. A big face is cut where it passes behind the
// camera before it's drawn.
function face3(G, pts) {
  const near = 6;
  const d = pts.map((p) => dot([p[0] - G.pos[0], p[1] - G.pos[1], p[2] - G.pos[2]], G.fw) - near);
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    if (d[i] >= 0) out.push(pts[i]);
    if (d[i] >= 0 !== d[j] >= 0) {
      const k = d[i] / (d[i] - d[j]);
      out.push([0, 1, 2].map((m) => lerp(pts[i][m], pts[j][m], k)));
    }
  }
  return out.length >= 3 ? out.map((p) => G.P(...p)) : null;
}

function drawRoom(G, alpha) {
  if (alpha <= 0) return;
  const { ctx } = G;
  const FAR = 320;
  const NEAR = -140;
  const quad = (pts, fill) => {
    const q = face3(G, pts);
    if (!q) return;
    outline(ctx, q);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  quad(
    [
      [NEAR, 0, 0],
      [BACK, 0, 0],
      [BACK, 0, FAR],
      [NEAR, 0, FAR],
    ],
    rgba(C.floor, alpha),
  );
  quad(
    [
      [NEAR, CEILING, 0],
      [NEAR, CEILING, FAR],
      [BACK, CEILING, FAR],
      [BACK, CEILING, 0],
    ],
    rgba(C.ceiling, alpha),
  );
  quad(
    [
      [NEAR, 0, 0],
      [NEAR, CEILING, 0],
      [BACK, CEILING, 0],
      [BACK, 0, 0],
    ],
    rgba(shade(C.wall, [0, 0, 1]), alpha),
  );
  quad(
    [
      [BACK, 0, 0],
      [BACK, CEILING, 0],
      [BACK, CEILING, FAR],
      [BACK, 0, FAR],
    ],
    rgba(shade(C.wall, [-1, 0, 0]), alpha),
  );
  // the shadows on the floor: along the runs' feet, under the island's
  // overhang
  const shadow = (pts, from, to, k) => {
    const q = face3(G, pts);
    if (!q) return;
    const a = G.P(...from);
    const b = G.P(...to);
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, `rgba(36,28,22,${k * alpha})`);
    g.addColorStop(1, "rgba(36,28,22,0)");
    outline(ctx, q);
    ctx.fillStyle = g;
    ctx.fill();
  };
  shadow(
    [
      [SIZE.run[0], 0.01, 24.5],
      [BACK, 0.01, 24.5],
      [BACK, 0.01, 36],
      [SIZE.run[0], 0.01, 36],
    ],
    [60, 0, 24.5],
    [60, 0, 36],
    0.35,
  );
  shadow(
    [
      [ISL.x0, 0.01, ISL.z1 - 15],
      [ISL.x1, 0.01, ISL.z1 - 15],
      [ISL.x1, 0.01, ISL.z1 + 10],
      [ISL.x0, 0.01, ISL.z1 + 10],
    ],
    [70, 0, ISL.z1 - 15],
    [70, 0, ISL.z1 + 10],
    0.4,
  );
}

// the pendants: the canopy at the ceiling, the cap, the crystal; the wire
const pendantParts = (drop) =>
  PENDANTS.flatMap((p) => [
    { b: box(p.x - 2.6, p.x + 2.6, CEILING - 0.8, CEILING, p.z - 2.6, p.z + 2.6), look: "grate" },
    { b: box(p.x - 0.8, p.x + 0.8, p.cap[0] + drop, p.cap[1] + drop, p.z - 0.8, p.z + 0.8), look: "grate" },
    { b: box(p.x - 1.1, p.x + 1.1, p.crystal[0] + drop, p.crystal[1] + drop, p.z - 1.1, p.z + 1.1), look: "crystal" },
  ]);

function drawWiresToCeiling(G, drop, alpha) {
  if (alpha <= 0) return;
  const { ctx } = G;
  ctx.beginPath();
  for (const p of PENDANTS) segment(ctx, G.P(p.x, p.cap[1] + drop, p.z), G.P(p.x, CEILING, p.z));
  ctx.strokeStyle = rgba(C.grate, 0.8 * alpha);
  ctx.lineWidth = 1;
  ctx.stroke();
}

// what the lights light: the pendants' crystals coming on one by one, near
// to far, a warm glow round each
function drawLights(G, t, k) {
  if (k <= 0) return;
  const { ctx } = G;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  PENDANTS.forEach((p, i) => {
    const on = k * smooth(span(t, LIGHTS[0] + i * 0.022, LIGHTS[0] + i * 0.022 + 0.04));
    if (on <= 0) return;
    const mid = G.P(p.x, (p.crystal[0] + p.crystal[1]) / 2, p.z);
    const r = G.unit * 16;
    const g = ctx.createRadialGradient(mid[0], mid[1], 0, mid[0], mid[1], r);
    g.addColorStop(0, rgba(C.glow, 0.32 * on));
    g.addColorStop(0.35, rgba(C.glow, 0.1 * on));
    g.addColorStop(1, rgba(C.glow, 0));
    ctx.fillStyle = g;
    ctx.fillRect(mid[0] - r, mid[1] - r, 2 * r, 2 * r);
    ctx.beginPath();
    segment(ctx, G.P(p.x, p.crystal[0] + 0.3, p.z), G.P(p.x, p.crystal[1] - 0.3, p.z));
    ctx.strokeStyle = rgba(C.glow, 0.5 * on);
    ctx.lineWidth = Math.max(2, G.unit * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba([255, 250, 238], 0.9 * on);
    ctx.lineWidth = Math.max(1, G.unit * 0.8);
    ctx.stroke();
  });
  ctx.restore();
}

// ---- the frames -------------------------------------------------------------------------
// `place`: cover()'s photo px to canvas px; `view`: the canvas's size.
function scene(ctx, { width, height, t, place, calm, fonts }) {
  const cam = camera(poseAt(t, place, { width, height }, calm), lens(place));
  const m0 = cam.P(...MIDDLE);
  const m1 = cam.P(MIDDLE[0] + 1, MIDDLE[1], MIDDLE[2]);
  return { ctx, P: cam.P, pos: cam.pos, fw: cam.fw, fonts, unit: Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) };
}

// The kitchen at `t`: the dark, the room, then everything in it back to
// front (the boxes as they're cut and closed, the stone, the fronts, the
// hood and the range, the pendants), then the lights.
export function drawScene(ctx, options) {
  const { width, height, t, calm } = options;
  const G = scene(ctx, options);

  const [cx, cy] = G.P(...MIDDLE);
  const R = Math.max(width, height);
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.9);
  bg.addColorStop(0, rgba(C.dark));
  bg.addColorStop(1, rgba(C.deep));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const room = smooth(span(t, ROOM[0], ROOM[1]));
  drawRoom(G, room);
  drawGrid(G, t);

  const solids = carcassParts(t, calm);
  const reach = calm ? 0.4 : 1;

  // the backsplashes, and the window with its wall
  const splashIn = smooth(span(t, SPLASH_IN[0], SPLASH_IN[1]));
  for (const b of SPLASHES) solids.push({ b, look: "marble", alpha: splashIn });
  solids.push({ b: WINDOW_PANE.frame, look: "window", alpha: room });

  // the hood, the liner, the range, the fridge's body, the channels
  const trimIn = span(t, TRIM_IN[0], TRIM_IN[1]);
  for (const p of TRIM) {
    const lift = p.look === "hood" ? 6 * reach * (1 - out3(trimIn)) : 0;
    solids.push({ b: moved(p.box, [0, lift, 0]), look: p.look, alpha: smooth(trimIn) });
  }

  // the counters coming down, the island's top after them, its ends coming
  // in from either side
  const ck = span(t, COUNTER_IN[0], COUNTER_IN[1]);
  for (const b of COUNTERS) solids.push({ b: moved(b, [0, 12 * reach * (1 - out3(ck)), 0]), look: "marble", alpha: smooth(span(ck, 0, 0.4)) });
  const ik = span(t, ISLAND_IN[0], ISLAND_IN[1]);
  ISLAND_STONE.forEach((b, i) => {
    const off = i === 0 ? [0, 12, 0] : [i === 1 ? -14 : 14, 0, 0];
    solids.push({ b: moved(b, scaled(off, reach * (1 - out3(ik)))), look: "marble", alpha: smooth(span(ik, 0, 0.4)) });
  });

  // the fronts, coming on from in front
  for (const f of FRONTS) {
    const k = span(t, FRONTS_AT + f.turn * FRONTS_SPREAD, FRONTS_AT + f.turn * FRONTS_SPREAD + 0.07);
    if (k <= 0) continue;
    solids.push({ b: moved(f.box, scaled(f.n, (calm ? 4 : 10) * (1 - out3(k)))), look: f.look, alpha: smooth(span(k, 0, 0.45)), extra: { n: f.n } });
  }

  // the pendants, down from the ceiling
  const drop = 14 * reach * (1 - out3(trimIn));
  for (const p of pendantParts(drop)) solids.push({ ...p, alpha: smooth(trimIn) });

  for (const s of backToFront(G, solids)) drawBox(G, s.b, s.look, s.alpha, s.extra);
  drawWiresToCeiling(G, drop, smooth(trimIn));

  drawLights(G, t, smooth(span(t, LIGHTS[0], LIGHTS[1])));
}

// The lines over it at `t`: the drawing, its dimensions, the cuts. What
// shows of the outlines (from the photo's place) is worked out along the
// way, eight edges a frame.
export function drawLines(ctx, options) {
  see(8);
  const G = scene(ctx, options);
  ctx.clearRect(0, 0, options.width, options.height);
  drawWires(G, options.t);
  drawDims(G, options.t);
  drawCuts(G, options.t, options.calm);
}
