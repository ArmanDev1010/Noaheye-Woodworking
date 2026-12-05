// The homepage hero's scene (12-05, round 4; the user: "a full background
// with animations… very very creative", "we can do 3d but I also want to see
// real images… from those it can turn into a real image from our projects",
// "the animations dont make it take a while… like LeTara or Vista", "people
// can see the progress"): one of his kitchens, the walnut chevron one, made
// in front of you the way his shop makes it, and then it's his photo of it.
//
//   DRAWN      on the dark, a fine line drawing of it draws itself, box by
//              box, with its dimensions as a shop drawing gives them
//   CUT        a router's bright point runs round each part, the part is
//              there behind it in birch plywood, and the parts close in
//   BUILT      the fronts go on (walnut laid in a chevron, matte gray),
//              the stone comes down, the lights come on in the channels
//   INSTALLED  the photo comes up through it: the same kitchen, from the
//              same place, as he photographed it in the client's home
//
// It lands on the photo because it's seen through the photo's own camera:
// PHOTO's position, direction and lens were solved, with the kitchen's sizes
// (kitchen.js), from points read off the photo (12-05: its doors' corners,
// the lit channels, the seams, the floor line; 3.5 px rms over 1080 px).
// While it's being made the camera comes in to that place from further
// back, keeping the kitchen's middle in view, and it arrives as the photo
// does. Two canvases: the kitchen (drawScene; the player fades it out over
// the photo) and the lines over it (drawLines: the drawing, its dimensions,
// the cuts), which stay a moment over the photo before they go.

import { CABINETS, CEILING, COUNTER, FRONTS, LEDS, RUN_END, SIZE, SPLASH, TRIM, box } from "./kitchen";

// ---- the photo and its camera ---------------------------------------------------
// `src` is his Instagram photo (1080 x 1920, 90 KB), soft on a big screen:
// the user is asking Tigran for his original files (12-05). The same photo
// at a higher resolution only needs `width`/`height` here (the numbers below
// are in this one's px: scale them); a different photo needs the camera and
// kitchen.js solved again.
export const PHOTO = {
  src: "/images/jobs/walnut-chevron-kitchen.jpg",
  width: 1080,
  height: 1920,
  // what a cropped frame keeps in view (photo px): beside the words, the
  // doors' foot, the stone and the lit channels; behind them (a phone, a
  // tablet), the right of it, with the tall's edge
  focus: { beside: [540, 1030], behind: [610, 900] },
  // the camera (scene inches, degrees) and its lens (photo px: the focal
  // length and where the lens's axis meets the photo; it was cropped)
  pos: [21.54, 70.34, 68.78],
  yaw: -29.29,
  pitch: 3.74,
  f: 652.6,
  ox: 849.1,
  oy: 702.1,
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
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

// ---- the palette (the materials as the photo has them) -----------------------------
const C = {
  deep: [10, 8, 6],
  dark: [24, 19, 15],
  line: [203, 165, 113], // the site's oak, for the drawing
  paper: [255, 246, 232], // the drawing over the photo
  hot: [255, 232, 196], // the cut
  birch: [214, 186, 146],
  ply: [150, 116, 78], // a plywood edge's layers
  band: [40, 37, 36], // a box's edges once its fronts go on
  matte: [95, 94, 93],
  walnut: [127, 81, 60],
  walnutDark: [74, 42, 27],
  walnutLight: [184, 128, 92],
  tall: [92, 87, 84],
  soffit: [48, 45, 51],
  marble: [28, 30, 35],
  vein: [228, 226, 222],
  channel: [20, 19, 19],
  wall: [26, 22, 24],
  floor: [172, 159, 152],
  ceiling: [167, 172, 177],
  led: [255, 214, 160],
};
const LOOKS = {
  matte: C.matte,
  walnut: C.walnut,
  tall: C.tall,
  soffit: C.soffit,
  channel: C.channel,
  marble: C.marble,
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
const FRONTS_AT = 0.38;
const FRONTS_SPREAD = 0.13;
const LIGHTS = [0.5, 0.58];
const SWEEP = [0.48, 0.58];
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
// keeping the kitchen's middle (MIDDLE) at `place.aim` (fractions of the
// picture: clear of the words), then where the photo has it.
const MIDDLE = [40, 52, 12];
const FROM = [18, 12, 46];

function lens(place) {
  return { f: PHOTO.f * place.s, ox: place.x + PHOTO.ox * place.s, oy: place.y + PHOTO.oy * place.s };
}

function camera({ pos, yaw, pitch }, L) {
  const cy = Math.cos(yaw * RAD);
  const sy = Math.sin(yaw * RAD);
  const cp = Math.cos(pitch * RAD);
  const sp = Math.sin(pitch * RAD);
  const fw = [-sy * cp, -sp, -cy * cp];
  const right = [cy, 0, -sy];
  const up = [-sy * sp, cp, -cy * sp];
  const P = (x, y, z) => {
    const dx = x - pos[0];
    const dy = y - pos[1];
    const dz = z - pos[2];
    const depth = Math.max(1, dx * fw[0] + dy * fw[1] + dz * fw[2]);
    const k = L.f / depth;
    return [L.ox + (dx * right[0] + dz * right[2]) * k, L.oy - (dx * up[0] + dy * up[1] + dz * up[2]) * k, depth];
  };
  return { pos, P };
}

// the direction that shows `target` `du`, `dv` photo px from the lens's axis
function aim(pos, target, du, dv) {
  const d = [target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]];
  return [Math.atan2(-d[0], -d[2]) / RAD + Math.atan(du / PHOTO.f) / RAD, Math.atan2(-d[1], Math.hypot(d[0], d[2])) / RAD - Math.atan(dv / PHOTO.f) / RAD];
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
  return { pos, yaw: yaw + AIM_FIX[0] * k, pitch: pitch + AIM_FIX[1] * k };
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
const FRONT = FACES[0];
const TOP = FACES[2];

// the light as the photo has it: soft, from the room in front and to the
// right, so the tall's side turned to the camera is the darker
const LIGHT = (() => {
  const v = [0.3, 0.55, 0.78];
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
})();
const lit = (n) => 0.52 + 0.48 * Math.max(0, dot(n, LIGHT));
const FRONT_LIT = lit([0, 0, 1]);
const shade = (c, n) => c.map((v) => v * (lit(n) / FRONT_LIT));

// the ceiling light the walnut reflects, above the camera and to its left
const SOFTBOX = [0, 150, 120];

const facing = (G, n, c) => dot(n, [G.pos[0] - c[0], G.pos[1] - c[1], G.pos[2] - c[2]]) > 0;
// a point on a face, `a` of the way across it and `b` up it
const at = (c, a, b) => [0, 1, 2].map((i) => c[0][i] + a * (c[1][i] - c[0][i]) + b * (c[3][i] - c[0][i]));
const moved = (b, [dx, dy, dz]) => box(b.x0 + dx, b.x1 + dx, b.y0 + dy, b.y1 + dy, b.z0 + dz, b.z1 + dz);
const centre = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2];
const away = (G, b) => {
  const c = centre(b);
  return Math.hypot(c[0] - G.pos[0], c[1] - G.pos[1], c[2] - G.pos[2]);
};
// the tall stands at the far end from wherever the camera is: drawn first
const isTall = (b) => b.x0 >= RUN_END - 0.01;
const order = (G) => (a, b) => isTall(b.b) - isTall(a.b) || away(G, b.b) - away(G, a.b);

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

// ---- a box, face by face --------------------------------------------------------------
// `look` names its material; `color` overrides it (the plywood as it warms,
// cools and darkens); `grain` (walnut) the way its grain runs.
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
  const isFront = face === FRONT;
  if (look === "ply") plyEdge(G, c, pts, alpha, extra.edge ?? 1);
  else if (look === "walnut" && isFront) {
    grain(G, c, pts, b, alpha, extra.grain ?? 1);
    sheen(G, face, c, pts, b, alpha, 0.1);
  } else if ((look === "matte" || look === "tall") && isFront) soft(G, c, pts, alpha, 0.05);
  else if (look === "marble" && (isFront || face === TOP)) veins(G, c, pts, b, alpha, face === TOP);
}

// a plywood edge: its layers, as fine lines along it, where it's wide
// enough on screen to show them
function plyEdge(G, c, pts, alpha, k) {
  const lu = Math.hypot(...[0, 1, 2].map((i) => c[1][i] - c[0][i]));
  const lv = Math.hypot(...[0, 1, 2].map((i) => c[3][i] - c[0][i]));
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

// A lacquered front's sheen: the ceiling light's reflection, a soft band
// where the face mirrors it back to the camera (so it slides across the
// fronts as the camera comes in).
function sheen(G, face, c, pts, b, alpha, k) {
  const { ctx } = G;
  const [n] = face;
  if (n[2] === 0) return;
  const plane = n[2] > 0 ? b.z1 : b.z0;
  const mirror = [SOFTBOX[0], SOFTBOX[1], 2 * plane - SOFTBOX[2]];
  const s = (plane - G.pos[2]) / (mirror[2] - G.pos[2]);
  const hit = G.pos.map((p, i) => p + s * (mirror[i] - p));
  const along = (hit[0] - b.x0) / (b.x1 - b.x0);
  const width = 30 / (b.x1 - b.x0);
  if (along < -width || along > 1 + width) return;
  const a = G.P(...at(c, 0, 0.5));
  const z = G.P(...at(c, 1, 0.5));
  const g = ctx.createLinearGradient(a[0], a[1], z[0], z[1]);
  const stop = (f, o) => g.addColorStop(clamp(f), `rgba(255,250,244,${o * alpha})`);
  stop(along - width, 0);
  stop(along - width * 0.35, k * 0.6);
  stop(along, k);
  stop(along + width * 0.35, k * 0.6);
  stop(along + width, 0);
  ctx.fillStyle = g;
  outline(ctx, pts);
  ctx.fill();
}

// Walnut, laid in a chevron: the grain runs at 45°, one way on a pair's
// left door and the other on its right, so the pair meets in a V. Long fine
// lines, darker and lighter, a little wavy.
function grain(G, c, pts, b, alpha, dir) {
  const { ctx } = G;
  const w = b.x1 - b.x0;
  const h = b.y1 - b.y0;
  const scale = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) / w; // px per inch
  const rand = rng(Math.round(b.x0 * 13 + b.y0 * 7));
  const local = (x, y) => G.P(...at(c, x / w, y / h));
  ctx.save();
  outline(ctx, pts);
  ctx.clip();
  // the figure: broad soft bands
  for (let s = -h; s < w + h; s += 4.5) {
    const k = rand();
    if (k > 0.6) continue;
    ctx.beginPath();
    segment(ctx, local(s + dir * -2, -2), local(s + dir * (h + 2), h + 2));
    ctx.strokeStyle = rgba(k < 0.32 ? C.walnutDark : C.walnutLight, (k < 0.32 ? 0.26 : 0.14) * alpha);
    ctx.lineWidth = Math.max(1, 2.2 * scale);
    ctx.stroke();
  }
  const dark = new Path2D();
  const light = new Path2D();
  for (let s = -h - 2; s < w + h + 2; s += 0.8) {
    const k = rand();
    if (k > 0.8) continue;
    const bend = (rand() - 0.5) * 1.4;
    const p0 = local(s + dir * -2, -2);
    const pm = local(s + bend + dir * (h / 2), h / 2);
    const p1 = local(s + dir * (h + 2), h + 2);
    const path = k < 0.55 ? dark : light;
    path.moveTo(p0[0], p0[1]);
    path.quadraticCurveTo(2 * pm[0] - (p0[0] + p1[0]) / 2, 2 * pm[1] - (p0[1] + p1[1]) / 2, p1[0], p1[1]);
  }
  ctx.lineWidth = Math.max(0.5, 0.12 * scale);
  ctx.strokeStyle = rgba(C.walnutDark, 0.42 * alpha);
  ctx.stroke(dark);
  ctx.strokeStyle = rgba(C.walnutLight, 0.22 * alpha);
  ctx.stroke(light);
  ctx.restore();
}

// Black stone with white veins, wandering across it.
const VEINS = (() => {
  const make = (seed, w, h, count) => {
    const rand = rng(seed);
    return Array.from({ length: count }, () => {
      let x = rand() * w;
      let y = rand() < 0.5 ? 0 : h * rand();
      let angle = (rand() < 0.5 ? 1 : -1) * (0.35 + rand() * 0.6) + (rand() < 0.5 ? 0 : Math.PI);
      const pts = [[x, y]];
      const steps = 10 + Math.floor(rand() * 16);
      for (let i = 0; i < steps; i++) {
        angle += (rand() - 0.5) * 0.7;
        x += Math.cos(angle) * 3.2;
        y += Math.sin(angle) * 3.2;
        pts.push([x, y]);
      }
      return { pts, w: 0.6 + rand() * 0.9, o: 0.35 + rand() * 0.45 };
    });
  };
  return { splash: make(7, RUN_END, 25, 9), top: make(19, RUN_END, 25, 7) };
})();

function veins(G, c, pts, b, alpha, isTop) {
  const { ctx } = G;
  const w = b.x1 - b.x0;
  const h = isTop ? b.z1 - b.z0 : b.y1 - b.y0;
  if (!isTop && h < 5) return;
  const set = isTop ? VEINS.top : VEINS.splash;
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
    ctx.strokeStyle = rgba(C.vein, 0.1 * v.o * alpha);
    ctx.lineWidth = Math.max(1.2, 1.1 * v.w * scale);
    ctx.stroke();
    ctx.strokeStyle = rgba(C.vein, 0.55 * v.o * alpha);
    ctx.lineWidth = Math.max(0.5, 0.16 * v.w * scale);
    ctx.stroke();
  }
  ctx.restore();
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

function carcassParts(t, calm) {
  const parts = [];
  const band = smooth(span(t, BAND[0], BAND[1]));
  for (const c of CABINETS) {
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
      const face = thin === 0 ? FACES[3] : thin === 1 ? FACES[2] : FACES[0];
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

// The drawing: each box's edges, growing out from its front corner, and
// each front's outline; the counter and the band over the wall cabinets.
const EDGES = [
  [[4, 5], [4, 7], [4, 0]],
  [[5, 6], [5, 1], [7, 6], [7, 3], [0, 1], [0, 3]],
  [[6, 2], [1, 2], [3, 2]],
];
const WIRES = [
  ...CABINETS.map((c) => ({ b: box(c.x0, c.x1, c.y0, c.y1, 0, c.d), at: c.turn * WIRES_SPREAD, hidden: true })),
  { b: COUNTER, at: 0.08, hidden: true },
  { b: TRIM[0].box, at: 0.1, hidden: true },
  ...FRONTS.map((f) => ({ b: f.box, at: 0.05 + f.turn * WIRES_SPREAD, face: true })),
];
// over the photo, only the edges it shows too: the fronts' outlines (above)
// and the counter's front and top
const SEEN = [FRONT, TOP].map(([, cornersFn]) => cornersFn(COUNTER));

// how strong the drawing is at `t`: drawn, quieter as the kitchen is built,
// over the photo a moment as it comes, then gone; the boxes' edges (which
// the finished kitchen hides) gone before the photo comes
const wiresAlpha = (t) => {
  if (t < PHOTO_AT) return lerp(0.9, 0.22, smooth(span(t, 0.36, 0.54)));
  return lerp(0.22, 0.6, smooth(span(t, PHOTO_AT, 0.68))) * (1 - smooth(span(t, 0.7, 0.9)));
};
const hiddenAlpha = (t) => 1 - smooth(span(t, 0.48, 0.58));

function drawWires(G, t) {
  const alpha = wiresAlpha(t);
  if (alpha <= 0) return;
  const { ctx } = G;
  const color = mix(C.line, C.paper, photoAt(t));
  // the boxes, as a drawing has them, the edges behind too
  const hidden = alpha * hiddenAlpha(t);
  if (hidden > 0) {
    ctx.beginPath();
    for (const w of WIRES) if (w.hidden) wire(G, w, t);
    ctx.strokeStyle = rgba(color, hidden);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.beginPath();
  for (const w of WIRES) if (!w.hidden) wire(G, w, t);
  if (hidden < 1)
    for (const face of SEEN) {
      const pts = face.map((q) => G.P(...q));
      for (let i = 0; i < 4; i++) segment(ctx, pts[i], pts[(i + 1) % 4]);
    }
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = 1;
  ctx.stroke();
}

// one wire, as far as it's drawn at `t`, added to the current path
function wire(G, w, t) {
  const { ctx } = G;
  const p = out3(span(t, w.at, w.at + 0.09));
  if (p <= 0) return;
  const c = cornersOf(w.b).map((q) => G.P(...q));
  if (w.face) {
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

// The drawing's dimensions, as a shop drawing gives them: the wall
// cabinets' width over them, the run's along the floor, the counter's height
// at the tall.
const DIMS = [
  { a: [0, 107, 13.75], b: [54, 107, 13.75], label: "4' 6\"", ext: [[0, 104.5], [54, 104.5]], axis: 1 },
  { a: [0, 0, 31], b: [RUN_END, 0, 31], label: "5' 8¾\"", ext: [[0, 0], [RUN_END, 0]], axis: 2 },
  { a: [RUN_END + 3, 0, 28], b: [RUN_END + 3, SIZE.counter, 28], label: "36¼\"", ext: [[RUN_END + 0.5, 0], [RUN_END + 0.5, SIZE.counter]], axis: 0 },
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
      [0, d.a],
      [1, d.b],
    ]) {
      const e = d.ext[i];
      const F = d.axis === 2 ? G.P(e[0], e[1], 25.5) : G.P(e[0], e[1], d.a[2]);
      const E = G.P(...end);
      segment(ctx, F, [lerp(F[0], E[0], p), lerp(F[1], E[1], p)]);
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
  for (let x = 0; x <= 132; x += 12) segment(ctx, G.P(x, 0, 0), G.P(x, 0, 60));
  for (let z = 0; z <= 60; z += 12) segment(ctx, G.P(0, 0, z), G.P(132, 0, z));
  ctx.strokeStyle = rgba(C.line, 0.14 * alpha);
  ctx.lineWidth = 1;
  ctx.stroke();
}

// ---- the room -------------------------------------------------------------------------
// The room comes up round the kitchen as it's finished, in the photo's
// tones (its pale floor and ceiling, the dark side wall), so the photo
// arrives on what's already there.
function drawRoom(G, alpha) {
  if (alpha <= 0) return;
  const { ctx } = G;
  const quad = (pts, color) => {
    outline(
      ctx,
      pts.map((p) => G.P(...p)),
    );
    ctx.fillStyle = rgba(color, alpha);
    ctx.fill();
  };
  const D = 64; // as far out as the camera ever sees, in front of it
  quad(
    [
      [0, 0, 0],
      [140, 0, 0],
      [140, 0, D],
      [0, 0, D],
    ],
    C.floor,
  );
  quad(
    [
      [0, CEILING, 0],
      [0, CEILING, D],
      [140, CEILING, D],
      [140, CEILING, 0],
    ],
    C.ceiling,
  );
  quad(
    [
      [0, 0, 0],
      [0, 0, D],
      [0, CEILING, D],
      [0, CEILING, 0],
    ],
    C.wall,
  );
  // the kitchen's shadow on the floor, along its foot
  const s0 = G.P(40, 0, 24.75);
  const s1 = G.P(40, 0, 40);
  const sg = ctx.createLinearGradient(s0[0], s0[1], s1[0], s1[1]);
  sg.addColorStop(0, `rgba(40,32,28,${0.35 * alpha})`);
  sg.addColorStop(1, "rgba(40,32,28,0)");
  ctx.fillStyle = sg;
  outline(
    ctx,
    [
      [0, 0.01, 24.75],
      [SIZE.width, 0.01, 24.75],
      [SIZE.width, 0.01, 40],
      [0, 0.01, 40],
    ].map((p) => G.P(...p)),
  );
  ctx.fill();
}

// what the lights light: the strips themselves, the fronts under each
// channel washed warm, coming on from the left
function drawLights(G, t, k) {
  if (k <= 0) return;
  const { ctx } = G;
  const sweep = lerp(-10, RUN_END + 10, span(t, SWEEP[0], SWEEP[1]));
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const f of FRONTS) {
    if (f.look !== "matte") continue;
    const y = f.box.y1;
    const b = f.box;
    const pts = FRONT[1](b).map((p) => G.P(...p));
    const A = G.P(b.x0, y, b.z1);
    const B = G.P(b.x0, y - 5, b.z1);
    const g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]);
    g.addColorStop(0, rgba(C.led, 0.14 * k));
    g.addColorStop(1, rgba(C.led, 0));
    ctx.fillStyle = g;
    outline(ctx, pts);
    ctx.fill();
  }
  for (const led of LEDS) {
    const end = Math.min(led.b[0], sweep);
    if (end <= led.a[0]) continue;
    const A = G.P(...led.a);
    const B = G.P(end, led.b[1], led.b[2]);
    ctx.beginPath();
    segment(ctx, A, B);
    ctx.strokeStyle = rgba(C.led, 0.3 * k);
    ctx.lineWidth = Math.max(3, G.unit * 1.1);
    ctx.stroke();
    ctx.strokeStyle = rgba([255, 244, 222], 0.95 * k);
    ctx.lineWidth = Math.max(1.2, G.unit * 0.35);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- the frames -------------------------------------------------------------------------
// `place`: cover()'s photo px to canvas px; `view`: the canvas's size.
function scene(ctx, { width, height, t, place, calm, fonts }) {
  const cam = camera(poseAt(t, place, { width, height }, calm), lens(place));
  const m0 = cam.P(40, 40, 24);
  const m1 = cam.P(41, 40, 24);
  return { ctx, P: cam.P, pos: cam.pos, fonts, unit: Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) };
}

// The kitchen at `t`: the dark, the room, the boxes, the fronts, the lights.
export function drawScene(ctx, options) {
  const { width, height, t, calm } = options;
  const G = scene(ctx, options);
  const lights = smooth(span(t, LIGHTS[0], LIGHTS[1]));

  const [cx, cy] = G.P(...MIDDLE);
  const R = Math.max(width, height);
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.9);
  bg.addColorStop(0, rgba(C.dark));
  bg.addColorStop(1, rgba(C.deep));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  drawRoom(G, smooth(span(t, ROOM[0], ROOM[1])));
  drawGrid(G, t);

  // the backsplash, and the wall cabinets' shadow on it
  const splashIn = smooth(span(t, SPLASH_IN[0], SPLASH_IN[1]));
  drawBox(G, SPLASH, "marble", splashIn);
  if (splashIn > 0) {
    const a = G.P(30, 61.5, 0.3);
    const b = G.P(30, 52, 0.3);
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, `rgba(0,0,0,${0.45 * splashIn})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    outline(
      ctx,
      FRONT[1](SPLASH).map((p) => G.P(...p)),
    );
    ctx.fill();
  }

  // the boxes and what goes on with them, the tall first, then farthest first
  const solids = carcassParts(t, calm);
  const trimIn = span(t, TRIM_IN[0], TRIM_IN[1]);
  for (const p of TRIM) solids.push({ b: p === TRIM[0] ? moved(p.box, [0, 6 * (1 - out3(trimIn)), 0]) : p.box, look: p.look, alpha: smooth(trimIn) });
  solids.sort(order(G));
  for (const s of solids) drawBox(G, s.b, s.look, s.alpha, s.extra);

  // the counter, coming down
  const ck = span(t, COUNTER_IN[0], COUNTER_IN[1]);
  drawBox(G, moved(COUNTER, [0, 12 * (1 - out3(ck)), 0]), "marble", smooth(span(ck, 0, 0.4)));

  // the fronts, coming on from in front
  const fronts = [];
  for (const f of FRONTS) {
    const k = span(t, FRONTS_AT + f.turn * FRONTS_SPREAD, FRONTS_AT + f.turn * FRONTS_SPREAD + 0.07);
    if (k <= 0) continue;
    fronts.push({ f, b: moved(f.box, [0, 0, (calm ? 4 : 10) * (1 - out3(k))]), alpha: smooth(span(k, 0, 0.45)) });
  }
  fronts.sort(order(G));
  for (const { f, b, alpha } of fronts) drawBox(G, b, f.look, alpha, { grain: f.grain });

  drawLights(G, t, lights);
}

// The lines over it at `t`: the drawing, its dimensions, the cuts.
export function drawLines(ctx, options) {
  const G = scene(ctx, options);
  ctx.clearRect(0, 0, options.width, options.height);
  drawWires(G, options.t);
  drawDims(G, options.t);
  drawCuts(G, options.t, options.calm);
}
