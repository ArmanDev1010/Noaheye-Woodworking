// The shop's starting pieces in 3D: each one on its own patch of floor
// against a wall, as the questions' rooms are drawn (the same parts,
// cabinets and finishes: model/rooms), at the size, finish and door style
// given. No page shows it now (12-22: the shop shows photos, which Tigran
// can add himself); it made the starting photos in public/images/shop/<piece>/
// (a page rendering pieceScene, screenshot in each finish and door style,
// with and without the things around it). Inches: x along the wall, y up,
// z out from it. What's on and around it (a lamp, a mirror, a TV) is there
// for scale, and the piece's note says it's not included.

import { C, SLAB, T, cabinet, counter, jar, makeScene, plant, runOf, shade } from "./rooms";

// the patch of floor and the wall behind it
function vignette(S, W, D, H, { floor = "floor" } = {}) {
  S.box("slab", 0, W, -SLAB, -1, -T, D, C.slab, { grow: "none", floorish: true });
  S.box("floor", 0, W, -1, 0, -T, D, floor === "tile" ? C.tile : C.floor, { mat: floor, grow: "none", floorish: true });
  S.box("wall", 0, W, 0, H, -T, 0, C.wall, { mat: "wall", grow: "none" });
  S.bounds = [0, -SLAB, -T, W, H, D];
  S.slab = [0, -T, W, D, -SLAB - 0.4];
}

const bodyOf = (S) => ({ color: S.body ? S.body.c : C.ply, mat: S.body && !S.body.grain ? "plain" : "wood" });

// four square legs under a box from u0 to u1, d deep (in the finish)
function legs(S, R, id, u0, u1, d, h, order) {
  const { color, mat } = bodyOf(S);
  const s = 1.5;
  const i = 1.25;
  for (const [k, a, b] of [
    [0, u0 + i, i],
    [1, u1 - i - s, i],
    [2, u0 + i, d - i - s],
    [3, u1 - i - s, d - i - s],
  ])
    R(`${id}.leg${k}`, a, a + s, 0, h, b, b + s, shade(color, 0.92), { order, grow: "up", mat });
}

// a table lamp: its foot, a stem, the shade
function lamp(S, id, x, y, z, order, { h = 16, r = 5 } = {}) {
  S.box(`${id}.foot`, x - 2.6, x + 2.6, y, y + 1, z - 2.6, z + 2.6, C.black, { order, grow: "pop", shape: "cyl" });
  S.box(`${id}.stem`, x - 0.35, x + 0.35, y + 1, y + h - 4, z - 0.35, z + 0.35, C.black, { order: order + 0.02, grow: "pop", noShadow: true });
  S.box(`${id}.shade`, x - r, x + r, y + h - 7, y + h, z - r, z + r, "#efe8dc", { order: order + 0.04, grow: "pop", shape: "cyl" });
}

// a stack of books lying flat
function bookStack(S, id, x, y, z, order) {
  const list = [
    [9, 6.5, 1.1, "#3f5161"],
    [8.2, 6, 0.9, "#b89a62"],
    [7.4, 5.4, 1, "#7b4a3a"],
  ];
  let top = y;
  list.forEach(([w, d, t, c], i) => {
    S.box(`${id}.b${i}`, x - w / 2 + i * 0.4, x + w / 2 + i * 0.4, top, top + t, z - d / 2, z + d / 2, c, { order: order + i * 0.03, grow: "pop" });
    top += t;
  });
}

// a round mirror on the wall
function roundMirror(S, id, x, y, r, order) {
  S.box(`${id}.frame`, x - r, x + r, y - r, y + r, 0, 0.8, C.black, { order, grow: "pop", shape: "cylz" });
  S.box(`${id}.glass`, x - r + 0.9, x + r - 0.9, y - r + 0.9, y + r - 0.9, 0.8, 1, C.white, { order: order + 0.02, grow: "pop", shape: "cylz", mat: "mirror", noShadow: true });
}

// ── the pieces ─────────────────────────────────────────────────────────────

function nightstand(S, { w, d, h }) {
  const W = 58;
  const D = 46;
  vignette(S, W, D, 58);
  const R = runOf(S, "back", 1);
  const u = (W - w) / 2;
  const LEG = 6;
  legs(S, R, "n", u, u + w, d, LEG, 0.02);
  cabinet(S, R, "n", { u, w, v: LEG, h: h - LEG, d, front: "drawers2", kick: false, order: 0.1 });
  lamp(S, "n.lamp", u + 6.5, h, 7.5, 0.7, { h: 17, r: 5.2 });
  bookStack(S, "n.bk", u + w - 7, h, d - 7, 0.8);
}

function dresser(S, { w, d, h }) {
  const W = 102;
  const D = 50;
  vignette(S, W, D, 78);
  const R = runOf(S, "back", 1);
  const u = (W - w) / 2;
  const LEG = 6;
  const cols = w >= 60 ? 3 : 2;
  legs(S, R, "dr", u, u + w, d, LEG, 0.02);
  const cw = w / cols;
  for (let i = 0; i < cols; i++) {
    cabinet(S, R, `dr.c${i}`, { u: u + cw * i, w: cw, v: LEG, h: h - LEG, d, front: "drawers3", kick: false, order: 0.1 + i * 0.07 });
  }
  roundMirror(S, "dr.mir", W / 2, h + 22, 15, 0.7);
  jar(S, "dr.vase", u + 7, h, 8, 2.4, 10, "#e6dfd2", 0.8);
  S.box("dr.br1", u + 6.6, u + 7.4, h + 9, h + 21, 7.6, 8.4, "#6a5440", { order: 0.85, grow: "pop", noShadow: true });
  S.box("dr.tray", u + w - 15, u + w - 5, h, h + 0.6, 4, 10, "#2f2b28", { order: 0.82, grow: "pop" });
}

function desk(S, { w, d, h }) {
  const W = 102;
  const D = 54;
  vignette(S, W, D, 70);
  const R = runOf(S, "back", 1);
  const u = (W - w) / 2;
  const { color, mat } = bodyOf(S);
  const TOP = 1.25;
  const under = h - TOP;
  const ped = 16;
  const pd = d - 1.5; // the top overhangs its front a little
  // a pedestal at the right; at 72 in, one at each end
  cabinet(S, R, "dk.p0", { u: u + w - ped, w: ped, h: under, d: pd, front: "drawers3", kick: false, order: 0.1 });
  if (w >= 72) cabinet(S, R, "dk.p1", { u, w: ped, h: under, d: pd, front: "drawers3", kick: false, order: 0.16 });
  else R("dk.side", u, u + TOP, 0, under, 0, pd, color, { order: 0.16, grow: "drop", mat });
  counter(S, R, "dk.top", u, u + w, under, d, { color, mat, order: 0.35, t: TOP });
  // a screen, a lamp, a mug
  const mid = u + (w >= 72 ? w / 2 : (w - ped) / 2 + 2);
  R("dk.scr", mid - 11, mid + 11, h + 6, h + 19, 5, 6, "#1c1c1e", { order: 0.7, grow: "pop" });
  S.box("dk.stand", mid - 0.6, mid + 0.6, h, h + 7, 6.6, 7.6, C.black, { order: 0.68, grow: "pop" });
  S.box("dk.foot", mid - 4, mid + 4, h, h + 0.5, 5, 11, C.black, { order: 0.66, grow: "pop" });
  lamp(S, "dk.lamp", u + w - 7, h, 7, 0.75, { h: 18, r: 4.6 });
  jar(S, "dk.mug", u + w - 15, h, d - 7, 1.7, 3.6, "#e9e4da", 0.8);
}

function vanity(S, { w, d, h }) {
  const W = 92;
  const D = 46;
  vignette(S, W, D, 86, { floor: "tile" });
  const R = runOf(S, "back");
  const u = (W - w) / 2;
  const v = 13;
  const two = w >= 60;
  if (two) {
    cabinet(S, R, "vn.c0", { u, w: w / 2, v, h, d, front: "drawers2", kick: false, order: 0.1 });
    cabinet(S, R, "vn.c1", { u: u + w / 2, w: w / 2, v, h, d, front: "drawers2", kick: false, order: 0.16 });
  } else cabinet(S, R, "vn.c0", { u, w, v, h, d, front: "drawers2", kick: false, order: 0.1 });
  counter(S, R, "vn.top", u - 0.25, u + w + 0.25, v + h, d + 1, { order: 0.4, t: 1.25 });
  const top = v + h + 1.25;
  const sinks = two ? [u + w / 4, u + (w * 3) / 4] : [u + w / 2];
  sinks.forEach((x, i) => {
    const sw = Math.min(16, w / (two ? 2 : 1) - 10);
    R(`vn.sink${i}`, x - sw / 2, x + sw / 2, top, top + 0.06, 5, 16, "#d8d5ce", { order: 0.6, grow: "pop", noShadow: true });
    S.box(`vn.tap${i}`, x - 0.6, x + 0.6, top, top + 9, 1.6, 2.8, C.black, { order: 0.65, grow: "pop", shape: "cyl" });
    S.box(`vn.sp${i}`, x - 0.6, x + 0.6, top + 7.8, top + 9, 1.6, 7.5, C.black, { order: 0.66, grow: "pop" });
    const mw = Math.min(24, w / sinks.length - 6);
    S.box(`vn.mr${i}`, x - mw / 2, x + mw / 2, top + 13, top + 43, 0, 0.6, C.black, { order: 0.7, grow: "pop", shape: "cylz" });
    S.box(`vn.m${i}`, x - mw / 2 + 0.8, x + mw / 2 - 0.8, top + 13.8, top + 42.2, 0.6, 0.9, C.white, { order: 0.72, grow: "pop", shape: "cylz", mat: "mirror", noShadow: true });
  });
  jar(S, "vn.soap", u + w - 5, top, 5, 1.5, 5, "#d9d1c4", 0.9);
  S.box("vn.mat", W / 2 - 14, W / 2 + 14, 0, 0.5, d + 4, d + 20, "#d6cdbf", { order: 0.95, grow: "pop", noShadow: true });
}

function consoleCab(S, { w, d, h }) {
  const W = 126;
  const D = 46;
  vignette(S, W, D, 88);
  const R = runOf(S, "back", 1);
  const u = (W - w) / 2;
  const bays = w >= 84 ? 3 : 2;
  const bw = w / bays;
  for (let i = 0; i < bays; i++) cabinet(S, R, `mc.c${i}`, { u: u + bw * i, w: bw, h, d, front: "doors", order: 0.1 + i * 0.07 });
  // the TV over it, a vase on it, a plant beside it
  const tv = Math.min(57, w - 8);
  R("mc.tv", W / 2 - tv / 2, W / 2 + tv / 2, h + 14, h + 14 + tv * 0.5625, 1.4, 3, "#1c1c1e", { order: 0.7, grow: "pop" });
  R("mc.scr", W / 2 - tv / 2 + 1, W / 2 + tv / 2 - 1, h + 15, h + 13 + tv * 0.5625, 3, 3.1, "#2c3034", { order: 0.72, grow: "pop", noShadow: true });
  jar(S, "mc.vase", u + w - 8, h, 8, 2.6, 9, "#e6dfd2", 0.8);
  plant(S, "mc.p0", Math.max(8, u - 9), 14, { r: 6, h: 13, leaves: 17, order: 0.9 });
}

const BUILD = { nightstand, dresser, desk, vanity, console: consoleCab };

// the scene for a piece at a size, finish and style: { parts, bounds, slab }
export function pieceScene({ model, size, finish, style }) {
  const S = makeScene({ room: "piece", style, finish });
  (BUILD[model] ?? nightstand)(S, size);
  return { parts: S.parts, bounds: S.bounds, slab: S.slab, focus: null };
}

// how a piece is looked at: from in front and a little to the right,
// turning less than a room does, a little lower
export const PIECE_VIEW = { mid: 0.5, sway: 0.3, swayCalm: 0.14, limit: [-0.9, 1.25], pitch: 0.36, lift: 2 };
