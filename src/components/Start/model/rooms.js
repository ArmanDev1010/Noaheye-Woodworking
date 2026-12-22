// The rooms the questions build in 3D (Start/RoomModel; 12-16, the user:
// "instead of 2d its 3d and that style", a room seen from a corner, cut
// away, on a slab of floor). What they pick changes it the way a job goes
// through the shop: before a room, a kitchen in plain white like an
// architect's model; a room picked, its cabinets drop in as bare plywood
// boxes, open; a style hangs the doors (flat with pulls, Shaker frames, or a
// handleless channel), in bare maple; a finish colors them.
//
// Inches: x along the back wall from the corner, y up from the floor, z out
// from the back wall. A run of cabinets is laid out in its own terms (u along
// the wall, v up, w out from it) and turned onto its wall.

export const T = 5; // the walls' thickness
export const SLAB = 7; // the floor's slab
const H = 104; // the walls' height

export const C = {
  wall: "#efebe5",
  slab: "#b8936b",
  floor: "#dcc39f",
  tile: "#e7e2da",
  stone: "#eeece6",
  ply: "#e6cfa6",
  plyIn: "#b89a6d",
  kick: "#3b342e",
  steel: "#c9cccd",
  steelDark: "#8e9394",
  black: "#26231f",
  glassDark: "#3e474b",
  white: "#f6f4ef",
  clay: "#f4f2ee",
  clayFloor: "#ece8e1",
  leaf: "#6c8b57",
  leaf2: "#55744a",
  pot: "#d9d2c6",
  bulb: "#f3e3bd",
  cord: "#2c2925",
  fabric: "#bdb5a8",
  rug: "#d8cfc0",
};

// the finishes as they read in light; `grain` for wood
export const FIN3 = {
  walnut: { c: "#7b5337", grain: true, pull: "#1f1c1a" },
  oak: { c: "#d6b386", grain: true, pull: "#1f1c1a" },
  white: { c: "#f4f1eb", grain: false, pull: "#b38b52" },
  color: { c: "#62796a", grain: false, pull: "#c9a46a" },
  unsure: { c: "#dfc9a5", grain: true, pull: "#3a332d" },
};
const BARE = { c: "#ead9bb", grain: true, pull: "#3a332d" };

const BOOKS = ["#7b4a3a", "#3f5161", "#b89a62", "#56604a", "#8f8578", "#2f2b28", "#a3644a", "#c9b79a"];
const CLOTHES = ["#e9e4da", "#30353b", "#b9a58a", "#6d7f8f", "#f2efe8", "#8b5a46", "#d8cdbb", "#46504a", "#a7b3b8"];

// ── the scene being made (Start/model/pieces makes the shop's pieces with it) ───────────────────────────────────────────────────

export function makeScene({ room, style, finish }) {
  const clay = !room;
  const fin = finish ? (FIN3[finish] ?? BARE) : BARE;
  const parts = [];
  const S = {
    clay,
    style: clay ? null : style,
    gola: style === "gola",
    shaker: style === "shaker",
    // what the cabinets are made of: plywood until there's a finish
    body: clay ? null : finish ? fin : null,
    fin,
    parts,
    // a part, from its min and max corners
    box(id, x0, x1, y0, y1, z0, z1, color, more = {}) {
      const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const s = [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)];
      // in white, everything but the window's glass is plain
      const white = clay && !more.keep;
      parts.push({
        ...more,
        id,
        c,
        s,
        color: white ? (more.floorish ? C.clayFloor : C.clay) : color,
        mat: white ? (more.mat === "wall" || more.mat === "floor" || more.mat === "tile" ? "wall" : "plain") : (more.mat ?? "plain"),
      });
    },
  };
  return S;
}

// a run along a wall: "back" (its fronts face +z) or "left" (+x); `at` its
// start along the wall, `off` how far out from it it stands (an island)
export function runOf(S, wall, off = 0) {
  return (id, u0, u1, v0, v1, w0, w1, color, more) =>
    wall === "back"
      ? S.box(id, u0, u1, v0, v1, w0 + off, w1 + off, color, { out: [0, 0, 1], ...more })
      : S.box(id, w0 + off, w1 + off, v0, v1, u0, u1, color, { out: [1, 0, 0], ...more });
}

// the floor, its slab and the two walls
function shell(S, W, D, { floor = "floor" } = {}) {
  S.box("slab", -T, W, -SLAB, -1, -T, D, C.slab, { grow: "none", floorish: true });
  S.box("floor", -T, W, -1, 0, -T, D, floor === "tile" ? C.tile : C.floor, { mat: floor, grow: "none", floorish: true });
  S.box("wall-back", -T, W, 0, H, -T, 0, C.wall, { mat: "wall", grow: "none" });
  S.box("wall-left", -T, 0, 0, H, 0, D, C.wall, { mat: "wall", grow: "none" });
  S.bounds = [-T, -SLAB, -T, W, H, D];
  S.slab = [-T, -T, W, D, -SLAB - 0.4];
}

// a window on the left wall: glass, a frame with a cross bar, a sill
function windowLeft(S, z0, z1, y0, y1) {
  const L = runOf(S, "left");
  const f = 2.2;
  L("win.glass", z0, z1, y0, y1, 0, 0.4, C.white, { mat: "glass", keep: true, grow: "none", noShadow: true });
  L("win.f1", z0 - 1, z1 + 1, y1, y1 + f, 0, 1.6, C.white, { grow: "none" });
  L("win.f2", z0 - 1, z1 + 1, y0 - f, y0, 0, 1.6, C.white, { grow: "none" });
  L("win.f3", z0 - 1, z0 + f - 1, y0, y1, 0, 1.6, C.white, { grow: "none" });
  L("win.f4", z1 - f + 1, z1 + 1, y0, y1, 0, 1.6, C.white, { grow: "none" });
  L("win.m1", (z0 + z1) / 2 - 0.7, (z0 + z1) / 2 + 0.7, y0, y1, 0, 1.2, C.white, { grow: "none" });
  L("win.m2", z0, z1, (y0 + y1) / 2 - 0.7, (y0 + y1) / 2 + 0.7, 0, 1.2, C.white, { grow: "none" });
  L("win.sill", z0 - 3, z1 + 3, y0 - f - 1.4, y0 - f, 0, 3.4, C.white, { grow: "none" });
}

// ── cabinets ───────────────────────────────────────────────────────────────

const GAP = 0.3; // between fronts
const PROUD = 0.8; // a front's thickness

// a run's fronts, the face split into doors and drawers ([v0, v1] from the
// face's foot, as shares of its height, top first in the lists below)
function layoutOf(front, w, hFace, place) {
  const door = (u0, u1, v0, v1, pull) => ({ u0, u1, v0, v1, kind: "door", pull });
  const drawers = (shares) => {
    const out = [];
    let top = hFace;
    shares.forEach((k, i) => {
      const h = hFace * k;
      out.push({ u0: 0, u1: w, v0: top - h, v1: top, kind: "drawer", first: i === 0 });
      top -= h;
    });
    return out;
  };
  const pullSide = place === "upper" ? "low" : "high";
  switch (front) {
    case "door":
      return [door(0, w, 0, hFace, `r-${pullSide}`)];
    case "doorL":
      return [door(0, w, 0, hFace, `l-${pullSide}`)];
    case "doors":
      return [door(0, w / 2, 0, hFace, `r-${pullSide}`), door(w / 2, w, 0, hFace, `l-${pullSide}`)];
    case "drawers3":
      return drawers([0.24, 0.36, 0.4]);
    case "drawers2":
      return drawers([0.5, 0.5]);
    case "drawers4":
      return drawers([0.25, 0.25, 0.25, 0.25]);
    case "drawer1":
      return drawers([1]);
    case "dw":
      return [{ u0: 0, u1: w, v0: 0, v1: hFace, kind: "drawer", first: true, tall: true }];
    case "tall2": {
      const split = Math.min(hFace * 0.6, 50);
      return [door(0, w, 0, split, "r-high"), door(0, w, split, hFace, "r-low")];
    }
    case "tall2pair": {
      const split = Math.min(hFace * 0.6, 50);
      return [
        door(0, w / 2, 0, split, "r-high"),
        door(w / 2, w, 0, split, "l-high"),
        door(0, w / 2, split, hFace, "r-low"),
        door(w / 2, w, split, hFace, "l-low"),
      ];
    }
    case "oven":
      return [
        { u0: 0, u1: w, v0: 0, v1: 18, kind: "drawer", first: true },
        { u0: 1.5, u1: w - 1.5, v0: 19, v1: 47, kind: "oven" },
        door(0, w, 48, hFace, "r-low"),
      ];
    default:
      return [];
  }
}

// One cabinet: its box, a toe kick, the inside showing while it has no doors
// (shelves in it), then the doors and drawers as the style makes them.
// `place`: base, upper or tall (where the pulls go); `open`: shelves only,
// never doors; `items`: what the open shelves hold.
export function cabinet(S, R, id, { u, w, v = 0, h, d, front, place = "base", kick = place !== "upper", open = false, items = null, order = 0 }) {
  const body = S.body ? S.body.c : C.ply;
  const bodyMat = S.body ? (S.body.grain ? "wood" : "plain") : "wood";
  const k = kick ? 4 : 0;
  const o = { order, grow: "drop" };
  if (kick) R(`${id}.kick`, u + 0.5, u + w - 0.5, v, v + k, 0, d - 3, C.kick, { ...o, noShadow: true });
  R(`${id}.box`, u, u + w, v + k, v + h, 0, d, body, { ...o, mat: bodyMat });
  if (S.clay) return;

  const f0 = v + k;
  const hFace = h - k;
  // the inside, while there are no doors: a darker plywood back, shelves
  if (open || !S.style) {
    const e = 0.75;
    R(`${id}.in`, u + e, u + w - e, f0 + e, v + h - e, d, d + 0.03, open && S.body ? shade(body, 0.8) : C.plyIn, { ...o, noShadow: true, order: order + 0.2, grow: "pop" });
    const n = Math.max(1, Math.round(hFace / 14) - 1);
    for (let i = 1; i <= n; i++) {
      const y = f0 + (hFace * i) / (n + 1);
      R(`${id}.sh${i}`, u + e, u + w - e, y - 0.37, y + 0.37, d, d + 0.08, open && S.body ? body : C.ply, { ...o, noShadow: true, order: order + 0.25, grow: "pop" });
    }
    if (items) items(R, { u, w, f0, hFace, d, n, order: order + 0.4 });
  }
  if (open || !S.style) return;

  const fronts = layoutOf(front, w, hFace, place);
  fronts.forEach((f, i) => frontOf(S, R, `${id}.f${i}`, f, { u, f0, d, place, order: order * 0.6 + i * 0.05 }));
  // handleless: a dark channel under the counter (and under a top drawer),
  // the fronts stepping down below it
  if (S.gola && place === "base") {
    R(`${id}.gola`, u, u + w, v + h - 1.8, v + h, d - 1.2, d + 0.02, C.black, { order: order * 0.6, grow: "pop", noShadow: true });
  }
}

// a front: its panel, a Shaker frame round it, a pull
function frontOf(S, R, id, f, { u, f0, d, place, order }) {
  const fin = S.fin;
  const color = fin.c;
  const mat = fin.grain ? "wood" : "plain";
  let u0 = u + f.u0 + GAP / 2;
  let u1 = u + f.u1 - GAP / 2;
  let v0 = f0 + f.v0 + GAP / 2;
  let v1 = f0 + f.v1 - GAP / 2;
  const o = { order, grow: "slide" };

  if (f.kind === "oven") {
    R(`${id}`, u0, u1, v0, v1, d, d + 0.6, C.steelDark, o);
    R(`${id}.glass`, u0 + 1.5, u1 - 1.5, v0 + 2, v1 - 6, d + 0.6, d + 0.7, C.glassDark, { ...o, noShadow: true });
    R(`${id}.bar`, u0 + 2, u1 - 2, v1 - 3.6, v1 - 2.6, d + 0.6, d + 2, C.steel, o);
    return;
  }

  // handleless: a channel takes the top of the face, under the counter; the
  // front reaching it steps down below it
  if (S.gola && place === "base" && (f.first || f.kind === "door")) v1 -= 1.8;
  if (S.gola && place === "upper") v0 -= 0.9; // a finger pull: the doors run past the box

  const w = u1 - u0;
  const h = v1 - v0;
  const shaker = S.shaker && w > 8 && h > 6.5;
  if (shaker) {
    const rail = Math.min(2.6, w * 0.16, h * 0.2);
    R(`${id}`, u0 + 0.2, u1 - 0.2, v0 + 0.2, v1 - 0.2, d, d + 0.5, color, { ...o, mat });
    R(`${id}.t`, u0, u1, v1 - rail, v1, d, d + PROUD + 0.15, color, { ...o, mat, noShadow: true });
    R(`${id}.b`, u0, u1, v0, v0 + rail, d, d + PROUD + 0.15, color, { ...o, mat, noShadow: true });
    R(`${id}.l`, u0, u0 + rail, v0 + rail, v1 - rail, d, d + PROUD + 0.15, color, { ...o, mat, noShadow: true });
    R(`${id}.r`, u1 - rail, u1, v0 + rail, v1 - rail, d, d + PROUD + 0.15, color, { ...o, mat, noShadow: true });
  } else {
    R(`${id}`, u0, u1, v0, v1, d, d + PROUD, color, { ...o, mat });
  }
  if (S.gola) return;

  // the pull: a bar, long on a flat front, short on a Shaker one
  const pc = fin.pull;
  const z0 = d + PROUD + (shaker ? 0.15 : 0);
  const z1 = z0 + 1.1;
  if (f.kind === "drawer") {
    const len = shaker ? Math.min(4.5, w * 0.3) : Math.min(w * 0.42, 14);
    const y = f.tall ? v1 - 3 : h > 9 ? v1 - Math.min(3.4, h * 0.3) : (v0 + v1) / 2;
    const cu = (u0 + u1) / 2;
    R(`${id}.pull`, cu - len / 2, cu + len / 2, y - 0.3, y + 0.3, z0, z1, pc, { ...o, order: o.order + 0.08, noShadow: true });
    return;
  }
  const [side, at] = (f.pull ?? "r-high").split("-");
  const len = shaker ? 3.6 : Math.min(9, h * 0.32);
  const edge = side === "r" ? u1 - 1.9 : u0 + 1.9;
  const y = at === "high" ? v1 - 2 - len / 2 : v0 + 2 + len / 2;
  R(`${id}.pull`, edge - 0.3, edge + 0.3, y - len / 2, y + len / 2, z0, z1, pc, { ...o, order: o.order + 0.08, noShadow: true });
}

export function counter(S, R, id, u0, u1, v, d, { color = C.stone, mat = "plain", order = 0.5, t = 1.5 } = {}) {
  R(id, u0, u1, v, v + t, 0, d, color, { order, grow: "drop", mat });
}

// open shelves on the wall, with what's on them
function floatingShelf(S, R, id, u0, u1, v, d, order) {
  const color = S.body ? S.body.c : C.ply;
  R(id, u0, u1, v, v + 1.5, 0, d, color, { order, grow: "drop", mat: S.body && !S.body.grain ? "plain" : "wood" });
}

// ── what furnishes it ──────────────────────────────────────────────────────

export function plant(S, id, x, z, { y = 0, r = 6, h = 10, leaves = 14, order = 1 } = {}) {
  const o = { order, grow: "pop", shape: "cyl" };
  S.box(`${id}.pot`, x - r, x + r, y, y + h, z - r, z + r, C.pot, o);
  const k = leaves / 14;
  const blobs = [
    [0, h + 7, 0, 9],
    [-4, h + 11, 2, 7],
    [4, h + 12, -2, 7.5],
    [1, h + 16, 1, 6],
    [-3, h + 6, -3, 6],
  ];
  blobs.forEach(([dx, dy, dz, rr], i) =>
    S.box(`${id}.l${i}`, x + dx * k - rr * k, x + dx * k + rr * k, y + dy * k - rr * k, y + dy * k + rr * k, z + dz * k - rr * k, z + dz * k + rr * k, i % 2 ? C.leaf2 : C.leaf, {
      shape: "sph",
      order: order + 0.1 + i * 0.05,
      grow: "pop",
    })
  );
}

function pendant(S, id, x, z, yBulb, order) {
  S.box(`${id}.cord`, x - 0.25, x + 0.25, yBulb + 4, H, z - 0.25, z + 0.25, C.cord, { order, grow: "pop", noShadow: true });
  S.box(`${id}.cap`, x - 1.6, x + 1.6, yBulb + 3.2, yBulb + 5.2, z - 1.6, z + 1.6, C.black, { order, grow: "pop", shape: "cyl", noShadow: true });
  S.box(`${id}.bulb`, x - 5, x + 5, yBulb - 5, yBulb + 5, z - 5, z + 5, C.bulb, { order: order + 0.05, grow: "pop", shape: "sph", mat: "bulb", noShadow: true });
}

function stool(S, id, x, z, order) {
  const o = { order, grow: "drop" };
  S.box(`${id}.seat`, x - 7, x + 7, 26, 28.5, z - 7, z + 7, S.body ? shade(S.fin.c, 0.95) : "#c9a77d", { ...o, shape: "cyl", mat: "wood" });
  for (const [dx, dz, i] of [
    [-4.4, -4.4, 0],
    [4.4, -4.4, 1],
    [-4.4, 4.4, 2],
    [4.4, 4.4, 3],
  ])
    S.box(`${id}.leg${i}`, x + dx - 0.45, x + dx + 0.45, 0, 26, z + dz - 0.45, z + dz + 0.45, C.black, { ...o, noShadow: true });
  S.box(`${id}.ring`, x - 5, x + 5, 9, 9.6, z - 5, z + 5, C.black, { ...o, noShadow: true, shape: "cyl" });
}

function books(R, id, u0, u1, y, d, order, seed = 0) {
  let u = u0 + 0.5;
  let i = 0;
  while (u < u1 - 1.5) {
    const w = 1 + ((i * 7 + seed * 3) % 5) * 0.35;
    const h = 7.5 + ((i * 5 + seed) % 4) * 1.1;
    if (u + w > u1 - 0.5) break;
    // a gap now and then, a book leaning into it would be too much: a gap
    if ((i + seed) % 7 === 5) u += 2.5;
    else R(`${id}.b${i}`, u, u + w, y, y + h, 1, Math.min(d - 1, 9), BOOKS[(i + seed) % BOOKS.length], { order: order + i * 0.02, grow: "pop", noShadow: true });
    u += w + 0.15;
    i++;
  }
}

export function jar(S, id, x, y, z, r, h, color, order) {
  S.box(id, x - r, x + r, y, y + h, z - r, z + r, color, { order, grow: "pop", shape: "cyl" });
}

// shade a color (k < 1 darker)
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => Math.max(0, Math.min(255, Math.round(x * k))));
  return `#${c.map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

// ── the rooms ──────────────────────────────────────────────────────────────

function kitchen(S) {
  const W = 192;
  const D = 156;
  shell(S, W, D);
  windowLeft(S, 66, 114, 42, 84);
  const R = runOf(S, "back");
  const at = (u) => 0.05 + u / 320;
  cabinet(S, R, "k.t1", { u: 0, w: 27, h: 90, d: 24, front: "oven", place: "tall", order: at(0) });
  cabinet(S, R, "k.t2", { u: 27, w: 27, h: 90, d: 24, front: "tall2", place: "tall", order: at(27) });
  cabinet(S, R, "k.b1", { u: 54, w: 18, h: 34.5, d: 24, front: "drawers3", order: at(54) });
  cabinet(S, R, "k.b2", { u: 72, w: 33, h: 34.5, d: 24, front: "doors", order: at(72) });
  cabinet(S, R, "k.b3", { u: 105, w: 24, h: 34.5, d: 24, front: "dw", order: at(105) });
  cabinet(S, R, "k.b4", { u: 129, w: 30, h: 34.5, d: 24, front: "drawers3", order: at(129) });
  cabinet(S, R, "k.b5", { u: 159, w: 33, h: 34.5, d: 24, front: "doors", order: at(159) });
  counter(S, R, "k.top", 54, W, 34.5, 25, { order: 0.55 });
  cabinet(S, R, "k.u1", { u: 54, w: 25.5, v: 54, h: 36, d: 13, front: "doorL", place: "upper", order: 0.45 + at(54) });
  cabinet(S, R, "k.u2", { u: 79.5, w: 25.5, v: 54, h: 36, d: 13, front: "door", place: "upper", order: 0.45 + at(80) });
  // the hood over the cooktop, plastered like the wall
  R("k.hood", 129, 159, 66, 76, 0, 20, C.white, { order: 0.75, grow: "drop" });
  R("k.chim", 136, 152, 76, H, 0, 11, C.white, { order: 0.8, grow: "drop" });
  floatingShelf(S, R, "k.sh1", 166, 192, 56, 10, 0.85);
  floatingShelf(S, R, "k.sh2", 166, 192, 71, 10, 0.9);
  // the sink and its tap, the cooktop
  R("k.sink", 77, 100, 36, 36.1, 4, 20, C.steelDark, { order: 0.75, grow: "pop", noShadow: true });
  S.box("k.tap", 87.8, 89.2, 36, 47, 2.2, 3.6, C.black, { order: 0.8, grow: "pop", shape: "cyl" });
  S.box("k.spout", 87.8, 89.2, 45.6, 47, 2.2, 10, C.black, { order: 0.82, grow: "pop" });
  R("k.hob", 131, 157, 36, 36.3, 3, 22, C.black, { order: 0.75, grow: "pop", noShadow: true });
  // on the shelves
  jar(S, "k.j1", 171, 57.5, 5, 2.4, 6, "#e8e2d6", 1.1);
  jar(S, "k.j2", 177, 57.5, 5, 2.4, 8, "#d4cbbd", 1.15);
  jar(S, "k.j3", 184, 72.5, 5, 3.4, 3, "#f2efe8", 1.2);
  plant(S, "k.p2", 187, 5, { y: 57.5, r: 2.6, h: 4, leaves: 6, order: 1.25 });

  // the island, its seats on the side toward you
  const I = (id, x0, x1, y0, y1, z0, z1, color, more) => S.box(id, x0, x1, y0, y1, z0, z1, color, more);
  const body = S.body ? S.body.c : C.ply;
  const bodyMat = S.body ? (S.body.grain ? "wood" : "plain") : "wood";
  I("k.isl", 64, 160, 0, 34.5, 76, 100, body, { order: 0.6, grow: "drop", mat: bodyMat });
  if (!S.clay && S.style) {
    // its seating side in panels, matching the doors
    for (let i = 0; i < 4; i++) {
      const x0 = 64 + i * 24 + GAP / 2;
      I(`k.ip${i}`, x0, x0 + 24 - GAP, 0.3, 34.2, 100, 100 + PROUD, S.fin.c, { order: 0.3 + i * 0.05, grow: "slide", mat: S.fin.grain ? "wood" : "plain", out: [0, 0, 1] });
    }
  }
  I("k.itop", 63, 161, 34.5, 36, 75.5, 112.5, C.stone, { order: 0.8, grow: "drop" });
  for (let i = 0; i < 3; i++) stool(S, `k.s${i}`, 86 + i * 26, 110, 1 + i * 0.08);
  for (let i = 0; i < 3; i++) pendant(S, `k.l${i}`, 86 + i * 26, 88, 64, 1.2 + i * 0.07);
  // a bowl of lemons, a plant on the island; a tall one by the window
  jar(S, "k.bowl", 92, 36, 88, 5.5, 2.4, "#efebe4", 1.3);
  for (const [dx, dz, i] of [
    [-1.6, -1, 0],
    [1.7, 0.6, 1],
    [0, 1.8, 2],
  ])
    S.box(`k.lemon${i}`, 92 + dx - 1.7, 92 + dx + 1.7, 37.6, 41, 88 + dz - 1.7, 88 + dz + 1.7, "#e9c64f", { order: 1.35 + i * 0.04, grow: "pop", shape: "sph", noShadow: true });
  plant(S, "k.p1", 136, 86, { y: 36, r: 3.2, h: 7, leaves: 8, order: 1.4 });
  plant(S, "k.p0", 16, 140, { r: 7, h: 14, leaves: 20, order: 1.45 });
  S.focus = { door: [92, 22, 26, 1.9], wood: [110, 40, 20, 1.35] };
}

function vanity(S) {
  const W = 132;
  const D = 108;
  shell(S, W, D, { floor: "tile" });
  windowLeft(S, 30, 66, 58, 86);
  const R = runOf(S, "back");
  cabinet(S, R, "v.c1", { u: 18, w: 36, v: 14, h: 20, d: 21, front: "drawers2", kick: false, order: 0.05 });
  cabinet(S, R, "v.c2", { u: 54, w: 36, v: 14, h: 20, d: 21, front: "drawers2", kick: false, order: 0.12 });
  counter(S, R, "v.top", 17.5, 90.5, 34, 22, { order: 0.4 });
  for (const [i, x] of [
    [0, 36],
    [1, 72],
  ]) {
    R(`v.sink${i}`, x - 8, x + 8, 35.5, 35.6, 5, 17, C.white, { order: 0.6, grow: "pop", noShadow: true });
    S.box(`v.tap${i}`, x - 0.6, x + 0.6, 35.5, 44, 1.6, 2.8, C.black, { order: 0.65, grow: "pop", shape: "cyl" });
    S.box(`v.sp${i}`, x - 0.6, x + 0.6, 42.8, 44, 1.6, 7.5, C.black, { order: 0.66, grow: "pop" });
    S.box(`v.mr${i}`, x - 12, x + 12, 48, 82, 0, 0.6, C.black, { order: 0.7, grow: "pop", shape: "cylz" });
    S.box(`v.m${i}`, x - 11.2, x + 11.2, 48.8, 81.2, 0.6, 0.9, C.white, { order: 0.72, grow: "pop", shape: "cylz", mat: "mirror", noShadow: true });
  }
  cabinet(S, R, "v.t1", { u: 100, w: 22, h: 86, d: 15, front: "tall2", place: "tall", order: 0.25 });
  // a towel on a bar, a mat, a plant by the window
  const L = runOf(S, "left");
  L("v.bar", 74, 96, 44, 45, 0, 3, C.black, { order: 0.9, grow: "pop" });
  L("v.towel", 76, 94, 26, 45.5, 2, 3.6, "#e4dccf", { order: 0.95, grow: "pop" });
  S.box("v.mat", 30, 78, 0, 0.6, 30, 54, "#d6cdbf", { order: 0.95, grow: "pop", noShadow: true });
  plant(S, "v.p0", 14, 92, { r: 6, h: 12, leaves: 16, order: 1.05 });
  jar(S, "v.soap", 50, 35.5, 6, 1.6, 5, "#d9d1c4", 0.9);
  S.focus = { door: [36, 24, 21, 2.1], wood: [54, 26, 21, 1.5] };
}

function closet(S) {
  const W = 156;
  const D = 132;
  shell(S, W, D);
  const R = runOf(S, "back");
  cabinet(S, R, "c.t1", { u: 0, w: 30, h: 92, d: 23, front: "tall2", place: "tall", order: 0.05 });
  cabinet(S, R, "c.d1", { u: 30, w: 36, h: 36, d: 23, front: "drawers4", order: 0.12 });
  // open sections: a rod, clothes on it; shelves of folded things
  const hang = (id, u0, u1, rods, order) => {
    R(`${id}.l`, u0, u0 + 0.75, 0, 92, 0, 23, S.body ? S.body.c : C.ply, { order, grow: "drop", mat: "wood" });
    R(`${id}.back`, u0, u1, rods.length > 1 ? 0 : 36, 92, 0, 0.5, S.body ? shade(S.body.c, 0.9) : C.plyIn, { order, grow: "drop", noShadow: true });
    rods.forEach((y, r) => {
      S.box(`${id}.rod${r}`, u0, u1, y - 0.6, y + 0.6, 11, 12.2, C.steel, { order: order + 0.1, grow: "pop", shape: "cylx", noShadow: true });
      const n = Math.floor((u1 - u0 - 2) / 3.2);
      for (let i = 0; i < n; i++) {
        const x = u0 + 2 + i * 3.2;
        const len = 22 + ((i * 5 + r * 3) % 4) * 4;
        R(`${id}.g${r}-${i}`, x, x + 1.4, y - len, y - 0.6, 2.5, 20.5, CLOTHES[(i * 3 + r * 2) % CLOTHES.length], { order: order + 0.2 + i * 0.015, grow: "pop", noShadow: i % 2 === 1 });
      }
    });
  };
  hang("c.h1", 30, 66, [84], 0.2);
  hang("c.h2", 66, 102, [86, 46], 0.28);
  // shelves with folded clothes
  R("c.s.l", 102, 102.75, 0, 92, 0, 23, S.body ? S.body.c : C.ply, { order: 0.34, grow: "drop", mat: "wood" });
  for (let i = 0; i < 6; i++) {
    const y = 6 + i * 14.5;
    R(`c.s.${i}`, 102.75, 132, y - 0.75, y, 0, 23, S.body ? S.body.c : C.ply, { order: 0.4 + i * 0.03, grow: "drop", mat: "wood", noShadow: true });
    if (i > 0 && i < 6) {
      for (let j = 0; j < 2; j++) {
        const x = 105 + j * 13;
        R(`c.f${i}-${j}`, x, x + 11, y, y + 4 + ((i + j) % 3), 4, 17, CLOTHES[(i * 2 + j * 5) % CLOTHES.length], { order: 0.7 + i * 0.03, grow: "pop", noShadow: true });
      }
    }
  }
  cabinet(S, R, "c.t2", { u: 132, w: 24, h: 92, d: 23, front: "tall2", place: "tall", order: 0.45 });
  R("c.crown", 0, W, 92, 93.5, 0, 23.5, S.body ? S.body.c : C.ply, { order: 0.6, grow: "drop", mat: "wood" });
  // shoes on the left wall
  const L = runOf(S, "left");
  cabinet(S, L, "c.sh", { u: 34, w: 60, h: 44, d: 14, front: "doors", open: true, order: 0.5, items: (Rr, { u, w, f0, hFace, d, n, order }) => {
    for (let r = 0; r <= n; r++) {
      const y = f0 + 0.75 + (hFace * r) / (n + 1);
      for (let i = 0; i < 4; i++) {
        const x = u + 3 + i * 14;
        if (x + 10 > u + w - 1) break;
        Rr(`c.shoe${r}-${i}`, x, x + 10, y, y + 3.6, 2, d - 2, ["#3a332d", "#a87d5b", "#e8e3da", "#6b4a35"][(r + i) % 4], { order: order + (r + i) * 0.03, grow: "pop", noShadow: true });
      }
    }
  } });
  // the dresser in the middle, drawers toward you
  const body = S.body ? S.body.c : C.ply;
  const bodyMat = S.body ? (S.body.grain ? "wood" : "plain") : "wood";
  S.box("c.isl", 56, 116, 4, 34.5, 70, 94, body, { order: 0.65, grow: "drop", mat: bodyMat });
  S.box("c.islk", 57, 115, 0, 4, 71, 91, C.kick, { order: 0.65, grow: "drop", noShadow: true });
  if (!S.clay && S.style) {
    const D2 = (id, u0, u1, v0, v1, w0, w1, color, more) => S.box(id, u0, u1, v0, v1, 70 + w0, 70 + w1, color, { out: [0, 0, 1], ...more });
    for (let i = 0; i < 2; i++) {
      const fronts = layoutOf("drawers4", 30, 30.5, "base");
      fronts.forEach((f, j) => frontOf(S, D2, `c.if${i}-${j}`, f, { u: 56 + i * 30, f0: 4, d: 24, place: "base", order: 0.3 + i * 0.1 + j * 0.04 }));
    }
  }
  S.box("c.itop", 55.5, 116.5, 34.5, 36, 69.5, 94.5, S.clay ? C.clay : C.stone, { order: 0.8, grow: "drop" });
  S.box("c.rug", 40, 132, 0, 0.5, 56, 116, C.rug, { order: 0.9, grow: "pop", noShadow: true });
  jar(S, "c.tray", 74, 36, 80, 6, 1, "#c9b48f", 1);
  plant(S, "c.p0", 102, 82, { y: 36, r: 3, h: 6, leaves: 7, order: 1.05 });
  S.focus = { door: [86, 22, 94, 1.9], wood: [86, 26, 94, 1.4] };
}

function laundry(S) {
  const W = 132;
  const D = 108;
  shell(S, W, D, { floor: "tile" });
  windowLeft(S, 40, 80, 48, 84);
  const R = runOf(S, "back");
  cabinet(S, R, "l.t1", { u: 0, w: 24, h: 88, d: 24, front: "tall2", place: "tall", order: 0.05 });
  for (const [i, u0] of [
    [0, 25.5],
    [1, 54.5],
  ]) {
    R(`l.m${i}`, u0, u0 + 27, 0, 38, 0, 27, C.white, { order: 0.15 + i * 0.1, grow: "drop" });
    R(`l.mc${i}`, u0 + 1, u0 + 26, 33, 37, 27, 27.4, "#dedbd5", { order: 0.25 + i * 0.1, grow: "pop", noShadow: true });
    S.box(`l.dr${i}`, u0 + 4.5, u0 + 22.5, 9, 27, 27, 28, "#b9bcbd", { order: 0.3 + i * 0.1, grow: "pop", shape: "cylz" });
    S.box(`l.dg${i}`, u0 + 6.5, u0 + 20.5, 11, 25, 28, 28.4, C.glassDark, { order: 0.32 + i * 0.1, grow: "pop", shape: "cylz", noShadow: true });
  }
  cabinet(S, R, "l.b1", { u: 84, w: 48, h: 38, d: 26, front: "doors", order: 0.3 });
  counter(S, R, "l.top", 24, W, 38, 28, { order: 0.55, color: S.clay ? C.clay : S.body ? S.body.c : C.ply, mat: S.body && !S.body.grain ? "plain" : "wood" });
  R("l.sink", 98, 120, 39.5, 39.6, 5, 21, C.steelDark, { order: 0.7, grow: "pop", noShadow: true });
  S.box("l.tap", 108.4, 109.6, 39.5, 49, 2, 3.2, C.black, { order: 0.75, grow: "pop", shape: "cyl" });
  S.box("l.spout", 108.4, 109.6, 47.8, 49, 2, 9, C.black, { order: 0.76, grow: "pop" });
  cabinet(S, R, "l.u1", { u: 24, w: 36, v: 58, h: 34, d: 13, front: "doors", place: "upper", order: 0.45 });
  cabinet(S, R, "l.u2", { u: 60, w: 36, v: 58, h: 34, d: 13, front: "doors", place: "upper", order: 0.5 });
  cabinet(S, R, "l.u3", { u: 96, w: 36, v: 58, h: 34, d: 13, front: "doors", place: "upper", order: 0.55 });
  S.box("l.basket", 8, 26, 0, 16, 74, 92, "#c9b28c", { order: 0.9, grow: "pop", shape: "cyl", mat: "wood" });
  S.box("l.linen", 10, 24, 16, 18, 76, 90, "#f2efe9", { order: 0.95, grow: "pop", shape: "cyl" });
  plant(S, "l.p0", 40, 14, { y: 39.5, r: 3, h: 6, leaves: 8, order: 1 });
  jar(S, "l.j1", 70, 39.5, 8, 2.6, 7, "#dfe6e8", 1);
  S.focus = { door: [108, 24, 26, 2.1], wood: [78, 72, 13, 1.45] };
}

function media(S) {
  const W = 180;
  const D = 144;
  shell(S, W, D);
  windowLeft(S, 60, 108, 40, 84);
  const R = runOf(S, "back");
  const tower = (id, u0, order) => {
    cabinet(S, R, `${id}.lo`, { u: u0, w: 30, h: 36, d: 16, front: "doors", order });
    cabinet(S, R, `${id}.hi`, { u: u0 + 1, w: 28, v: 36, h: 60, d: 14, front: "doors", open: true, place: "upper", kick: false, order: order + 0.15, items: (Rr, { u, w, f0, hFace, n, order: o2 }) => {
      for (let r = 0; r <= n; r++) {
        const y = f0 + 0.75 + (hFace * r) / (n + 1);
        if (r % 2 === 0) books(Rr, `${id}.bk${r}`, u + 1, u + w * 0.62, y, 12, o2 + r * 0.05, r + u0);
        else jar(S, `${id}.v${r}`, u0 + 20 + 1, y, 6, 2.8, 7, "#e6e0d5", o2 + r * 0.05);
      }
    } });
  };
  tower("m.L", 0, 0.05);
  tower("m.R", 150, 0.2);
  // the slatted wall behind the TV, in the finish
  const slat = S.body ? S.body.c : C.ply;
  for (let i = 0; i < 24; i++) {
    const u = 36 + i * 4.5;
    R(`m.slat${i}`, u, u + 3, 30, H, 0, 1.4, slat, { order: 0.3 + i * 0.015, grow: "up", mat: S.body && !S.body.grain ? "plain" : "wood", noShadow: true });
  }
  R("m.back", 36, 144, 30, H, 0, 0.4, C.kick, { order: 0.3, grow: "up", noShadow: true });
  for (let i = 0; i < 4; i++) cabinet(S, R, `m.c${i}`, { u: 36 + i * 27, w: 27, v: 10, h: 18, d: 18, front: "drawer1", kick: false, order: 0.45 + i * 0.06 });
  R("m.tv", 50, 130, 42, 86, 1.4, 3, "#1c1c1e", { order: 0.8, grow: "pop" });
  R("m.scr", 51, 129, 43, 85, 3, 3.1, "#2c3034", { order: 0.82, grow: "pop", noShadow: true });
  // a rug, a low table, the sofa facing the wall
  S.box("m.rug", 30, 150, 0, 0.5, 60, 132, C.rug, { order: 0.9, grow: "pop", noShadow: true });
  S.box("m.tbl", 68, 112, 12, 15, 74, 92, S.body ? S.body.c : "#c9a77d", { order: 0.95, grow: "drop", mat: "wood" });
  S.box("m.tbll", 70, 110, 0, 12, 76, 90, C.black, { order: 0.95, grow: "drop" });
  S.box("m.sofa", 48, 132, 0, 17, 104, 138, C.fabric, { order: 1, grow: "drop" });
  S.box("m.sofab", 48, 132, 17, 31, 130, 138, C.fabric, { order: 1.05, grow: "drop" });
  S.box("m.sofaa1", 44, 52, 0, 25, 102, 138, shade(C.fabric, 0.97), { order: 1.08, grow: "drop" });
  S.box("m.sofaa2", 128, 136, 0, 25, 102, 138, shade(C.fabric, 0.97), { order: 1.08, grow: "drop" });
  jar(S, "m.vase", 84, 15, 83, 2.4, 8, "#e6dfd2", 1.15);
  plant(S, "m.p0", 14, 128, { r: 7, h: 14, leaves: 20, order: 1.2 });
  S.focus = { door: [90, 20, 18, 2], wood: [90, 50, 10, 1.35] };
}

function office(S) {
  const W = 144;
  const D = 120;
  shell(S, W, D);
  windowLeft(S, 50, 90, 42, 84);
  const R = runOf(S, "back");
  cabinet(S, R, "o.p1", { u: 0, w: 18, h: 28.5, d: 24, front: "drawers3", kick: false, order: 0.05 });
  cabinet(S, R, "o.p2", { u: 54, w: 18, h: 28.5, d: 24, front: "drawers2", kick: false, order: 0.12 });
  counter(S, R, "o.desk", 0, 72, 28.5, 25, { order: 0.4, color: S.clay ? C.clay : S.body ? S.body.c : C.ply, mat: S.body && !S.body.grain ? "plain" : "wood" });
  cabinet(S, R, "o.u1", { u: 0, w: 24, v: 52, h: 30, d: 13, front: "doorL", place: "upper", order: 0.45 });
  cabinet(S, R, "o.u2", { u: 24, w: 24, v: 52, h: 30, d: 13, front: "door", open: true, place: "upper", order: 0.5, items: (Rr, { u, w, f0, hFace, n, order }) => {
    for (let r = 0; r <= n; r++) books(Rr, `o.ub${r}`, u + 1, u + w - 1, f0 + 0.75 + (hFace * r) / (n + 1), 12, order + r * 0.05, r * 3);
  } });
  cabinet(S, R, "o.u3", { u: 48, w: 24, v: 52, h: 30, d: 13, front: "door", place: "upper", order: 0.55 });
  cabinet(S, R, "o.bl1", { u: 84, w: 30, h: 30, d: 16, front: "doors", order: 0.3 });
  cabinet(S, R, "o.bl2", { u: 114, w: 30, h: 30, d: 16, front: "doors", order: 0.36 });
  cabinet(S, R, "o.bc", { u: 84, w: 60, v: 30, h: 66, d: 13, front: "doors", open: true, place: "upper", kick: false, order: 0.5, items: (Rr, { u, w, f0, hFace, n, order }) => {
    for (let r = 0; r <= n; r++) books(Rr, `o.bb${r}`, u + 1, u + w - 1, f0 + 0.75 + (hFace * r) / (n + 1), 12, order + r * 0.05, r * 2 + 1);
  } });
  // a screen, a lamp, the chair
  R("o.scr", 26, 48, 36, 50, 4, 5, "#1c1c1e", { order: 0.8, grow: "pop" });
  S.box("o.stand", 36.4, 37.6, 30, 37, 4.6, 5.6, C.black, { order: 0.78, grow: "pop" });
  S.box("o.lampb", 62, 68, 30, 31, 4, 10, C.black, { order: 0.85, grow: "pop", shape: "cyl" });
  S.box("o.lamps", 64.6, 65.4, 31, 44, 6.6, 7.4, C.black, { order: 0.86, grow: "pop", noShadow: true });
  S.box("o.lamph", 61, 69, 42, 47, 3, 11, "#e9e2d3", { order: 0.88, grow: "pop", shape: "cyl" });
  S.box("o.seat", 26, 46, 17, 20, 34, 52, "#3d3a36", { order: 0.9, grow: "drop" });
  S.box("o.back", 27, 45, 20, 40, 50, 53, "#3d3a36", { order: 0.95, grow: "drop" });
  S.box("o.post", 35, 37, 4, 17, 42, 44, C.black, { order: 0.9, grow: "drop", shape: "cyl" });
  S.box("o.base", 28, 44, 2, 4, 35, 51, C.black, { order: 0.9, grow: "drop", shape: "cyl" });
  S.box("o.rug", 12, 72, 0, 0.5, 30, 86, C.rug, { order: 0.85, grow: "pop", noShadow: true });
  plant(S, "o.p0", 14, 104, { r: 7, h: 14, leaves: 18, order: 1.05 });
  S.focus = { door: [9, 16, 24, 2.1], wood: [36, 50, 13, 1.4] };
}

function other(S) {
  const W = 132;
  const D = 108;
  shell(S, W, D);
  windowLeft(S, 46, 86, 42, 84);
  const R = runOf(S, "back");
  // a sideboard on legs
  cabinet(S, R, "x.c1", { u: 24, w: 28, v: 7, h: 25, d: 18, front: "doors", kick: false, order: 0.08 });
  cabinet(S, R, "x.c2", { u: 52, w: 28, v: 7, h: 25, d: 18, front: "drawers3", kick: false, order: 0.16 });
  cabinet(S, R, "x.c3", { u: 80, w: 28, v: 7, h: 25, d: 18, front: "doors", kick: false, order: 0.24 });
  counter(S, R, "x.top", 23.5, 108.5, 32, 18.5, { order: 0.45, t: 1.25, color: S.clay ? C.clay : S.body ? S.body.c : C.ply, mat: S.body && !S.body.grain ? "plain" : "wood" });
  for (const [i, u0, w0] of [
    [0, 26, 2],
    [1, 104.5, 2],
    [2, 26, 14.5],
    [3, 104.5, 14.5],
  ])
    R(`x.leg${i}`, u0, u0 + 1.5, 0, 7, w0, w0 + 1.5, C.black, { order: 0.05, grow: "up", noShadow: true });
  // a print over it, a lamp and a vase on it
  R("x.art", 44, 88, 46, 78, 0, 1.4, C.black, { order: 0.7, grow: "pop" });
  R("x.art1", 45.5, 86.5, 47.5, 76.5, 1.4, 1.5, "#f1ece3", { order: 0.72, grow: "pop", noShadow: true });
  S.box("x.art2", 54, 72, 54, 72, 1.5, 1.6, "#c98a5e", { order: 0.74, grow: "pop", noShadow: true, shape: "cylz" });
  R("x.art3", 64, 80, 52, 58, 1.5, 1.62, "#59705f", { order: 0.76, grow: "pop", noShadow: true });
  S.box("x.lampb", 32, 38, 33.25, 46, 6, 12, "#d8cfc2", { order: 0.85, grow: "pop", shape: "cyl" });
  S.box("x.lamps", 29, 41, 46, 54, 3, 15, "#efe8dc", { order: 0.88, grow: "pop", shape: "cyl" });
  jar(S, "x.vase", 98, 33.25, 9, 2.6, 9, "#5f5a52", 0.9);
  S.box("x.br1", 97.6, 98.4, 42, 58, 8.6, 9.4, "#6a5440", { order: 0.95, grow: "pop", noShadow: true });
  S.box("x.br2", 98.6, 99.4, 42, 54, 9.6, 10.4, "#6a5440", { order: 0.97, grow: "pop", noShadow: true });
  S.box("x.rug", 20, 112, 0, 0.5, 34, 96, C.rug, { order: 1, grow: "pop", noShadow: true });
  plant(S, "x.p0", 14, 94, { r: 7, h: 14, leaves: 20, order: 1.1 });
  S.focus = { door: [38, 20, 18, 2.1], wood: [66, 22, 18, 1.5] };
}

const BUILDERS = { kitchen, vanity, closet, laundry, media, office, other };

// the scene for these answers: { parts, bounds, slab, focus }
export function sceneOf({ room, style, finish }) {
  const S = makeScene({ room, style, finish });
  (BUILDERS[room] ?? kitchen)(S);
  return { parts: S.parts, bounds: S.bounds, slab: S.slab, focus: S.focus ?? null };
}
