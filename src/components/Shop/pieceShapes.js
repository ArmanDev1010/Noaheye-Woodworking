// Pieces of furniture drawn in perspective as flat shaded boxes, for the
// shop's "Made to your measure" tile (Shop/CustomTile, 12-23), its wide
// banner (Shop/CustomBanner, where they stand in their room) and the form
// for a piece of their own (Shop/CustomStage: built as they answer): the same
// look as the nightstand's placeholder pictures (lit from the front left
// and above, on the shop's gray, a soft shadow under it), small enough to
// draw again every frame while one piece turns into the next.
// Inches: x across its width (its middle at 0), y up from the floor, z
// from its back to its front (its middle at 0).

export const WOODS = {
  walnut: { name: "Walnut", rgb: [104, 68, 45] },
  oak: { name: "White oak", rgb: [204, 172, 128] },
  black: { name: "Black oak", rgb: [52, 47, 43] },
  white: { name: "Painted white", rgb: [247, 246, 243] },
  painted: { name: "Painted", rgb: [128, 142, 124] }, // a sage, for "a color"
  unsure: { name: "Maple", rgb: [226, 204, 168] }, // bare wood: not picked yet
};
const BRASS = [196, 158, 92];
const GAP = [34, 28, 24]; // the shade between doors and round them
const GLASS = [58, 64, 62];
const STONE = [238, 235, 229];

export const box = (x0, x1, y0, y1, z0, z1, color, k = 1) => ({ x0, x1, y0, y1, z0, z1, color, k });

// A front: the gap round it, then its doors or drawers in rows from the
// top (each row { h: its share, n: how many across, kind: "drawer" or
// "door", glass }), the line between them a hair wide; and their pulls,
// boxes standing off the face (a drawer's a bar across, a door's a bar
// upright by the edge it opens from).
function fronts(x0, x1, y0, y1, z, rows, c) {
  const g = 0.3;
  const r = 0.16;
  const front = [{ x0: x0 + g, x1: x1 - g, y0: y0 + g, y1: y1 - g, color: GAP }];
  const pulls = [];
  const W = x1 - x0 - 2 * g;
  const total = rows.reduce((n, row) => n + row.h, 0);
  let top = y1 - g;
  for (const row of rows) {
    const h = ((y1 - y0 - 2 * g) * row.h) / total;
    for (let k = 0; k < row.n; k++) {
      const a = x0 + g + (W * k) / row.n;
      const b = x0 + g + (W * (k + 1)) / row.n;
      const f = { x0: a + r, x1: b - r, y0: top - h + r, y1: top - r, color: c };
      front.push(f);
      if (row.glass) front.push({ x0: f.x0 + 2.2, x1: f.x1 - 2.2, y0: f.y0 + 2.2, y1: f.y1 - 2.2, color: GLASS });
      const fh = f.y1 - f.y0;
      if (row.kind === "door") {
        const len = Math.min(5, fh * 0.2);
        const y = fh > 24 ? f.y1 - Math.min(9, fh * 0.28) : (f.y0 + f.y1) / 2;
        // doors open from the middle of each pair; a lone one from its right
        const x = row.n > 1 && k % 2 === 1 ? f.x0 + 1.6 : f.x1 - 1.6;
        pulls.push(box(x - 0.3, x + 0.3, y - len, y + len, z, z + 0.9, BRASS));
      } else {
        const len = Math.min(3.5, (f.x1 - f.x0) * 0.18);
        const x = (f.x0 + f.x1) / 2;
        const y = f.y1 - Math.min(2.6, fh * 0.32);
        pulls.push(box(x - len, x + len, y - 0.3, y + 0.3, z, z + 0.9, BRASS));
      }
    }
    top -= h;
  }
  return { front, pulls };
}

// four square legs, `l` thick and in from the corners by `i`, the back two
// first (as the camera sees them)
function legs(W, D, h, c, l = 1.5, i = 1) {
  return [
    [W / 2 - i - l, -D / 2 + i],
    [-W / 2 + i, -D / 2 + i],
    [W / 2 - i - l, D / 2 - i - l],
    [-W / 2 + i, D / 2 - i - l],
  ].map(([x, z]) => box(x, x + l, 0, h, z, z + l, c, 0.9));
}

// a body with its fronts and their pulls, from `y0` up to `y1`
function carcass(W, D, y0, y1, rows, c) {
  const { front, pulls } = fronts(-W / 2, W / 2, y0, y1, D / 2, rows, c);
  return [{ ...box(-W / 2, W / 2, y0, y1, -D / 2, D / 2, c), front }, ...pulls];
}
// the same, anywhere: from x0 to x1, z0 back to z1 its front
function body(x0, x1, y0, y1, z0, z1, rows, c) {
  const { front, pulls } = fronts(x0, x1, y0, y1, z1, rows, c);
  return [{ ...box(x0, x1, y0, y1, z0, z1, c), front }, ...pulls];
}
const plinth = (W, D, c, p = 3) => box(-W / 2 + 1, W / 2 - 1, 0, p, -D / 2 + 1, D / 2 - 1.5, c, 0.55);
const across = (W, size) => Math.max(2, Math.round(W / size));

// each shape's boxes at a size (`c` the wood's color, `k` a box's shade),
// in the order they're drawn, far to near as the camera sees them (from
// the front left: its right side is the far one); `front`: shapes on a
// box's front face (doors and the gap round them), drawn with it.
const SHAPES = {
  // a waterfall bench: its seat running down its two ends, a shelf between
  bench(W, D, H, c) {
    const t = 1.75;
    return [
      box(W / 2 - t, W / 2, 0, H - t, -D / 2, D / 2, c),
      box(-W / 2 + t, W / 2 - t, 4, 4.9, -D / 2 + 1.2, D / 2 - 1.2, c, 0.9),
      box(-W / 2, -W / 2 + t, 0, H - t, -D / 2, D / 2, c),
      box(-W / 2, W / 2, H - t, H, -D / 2, D / 2, c),
    ];
  },
  // two drawers on short legs
  nightstand(W, D, H, c) {
    const l = Math.min(5, H * 0.2);
    return [...legs(W, D, l, c), ...carcass(W, D, l, H, [{ h: 1, n: 1 }, { h: 1, n: 1 }], c)];
  },
  // three rows of drawers on a plinth, two across once it's wide
  dresser(W, D, H, c) {
    const n = W > 40 ? 2 : 1;
    return [plinth(W, D, c), ...carcass(W, D, 3, H, [{ h: 0.85, n }, { h: 1, n }, { h: 1.15, n }], c)];
  },
  // a top on a panel at its left and a pedestal of drawers at its right,
  // a modesty panel between them at the back
  desk(W, D, H, c) {
    const t = 1.25;
    const ped = Math.min(18, W * 0.36);
    const { front, pulls } = fronts(W / 2 - ped, W / 2, 0, H - t, D / 2, [{ h: 0.8, n: 1 }, { h: 1, n: 1 }, { h: 1.3, n: 1 }], c);
    return [
      box(-W / 2 + t, W / 2 - ped, H - t - Math.min(12, H * 0.4), H - t, -D / 2 + 1, -D / 2 + 1.75, c, 0.8),
      { ...box(W / 2 - ped, W / 2, 0, H - t, -D / 2, D / 2, c), front },
      ...pulls,
      box(-W / 2, -W / 2 + t, 0, H - t, -D / 2, D / 2, c),
      box(-W / 2, W / 2, H - t, H, -D / 2, D / 2, c),
    ];
  },
  // low and long: doors on short legs
  console(W, D, H, c) {
    const l = Math.min(4, H * 0.18);
    return [...legs(W, D, l, c), ...carcass(W, D, l, H, [{ h: 1, n: across(W, 22), kind: "door" }], c)];
  },
  // doors on taller legs
  sideboard(W, D, H, c) {
    const l = Math.min(6, H * 0.18);
    return [...legs(W, D, l, c), ...carcass(W, D, l, H, [{ h: 1, n: across(W, 18), kind: "door" }], c)];
  },
  // glass doors over wood ones, on a plinth
  bar(W, D, H, c) {
    const n = W > 26 ? 2 : 1;
    return [plinth(W, D, c), ...carcass(W, D, 3, H, [{ h: 2.3, n, kind: "door", glass: true }, { h: 1, n, kind: "door" }], c)];
  },
  // hung on the wall a foot off the floor: drawers under a stone top
  vanity(W, D, H, c) {
    const y = 12;
    const t = 1.25;
    const n = W > 40 ? 2 : 1;
    return [...carcass(W, D, y, y + H - t, [{ h: 1, n }, { h: 1, n }], c), box(-W / 2, W / 2, y + H - t, y + H, -D / 2, D / 2 + 0.4, STONE)];
  },
  // something else: a plain cabinet, its doors on a plinth
  other(W, D, H, c) {
    return [plinth(W, D, c), ...carcass(W, D, 3, H, [{ h: 1, n: W > 24 ? 2 : 1, kind: "door" }], c)];
  },
  // open shelves on a toe kick, its back a shade darker
  bookcase(W, D, H, c) {
    const t = 0.75;
    const kick = 3;
    const parts = [box(-W / 2 + t, W / 2 - t, kick, H - t, -D / 2, -D / 2 + 0.5, c, 0.78), box(W / 2 - t, W / 2, 0, H, -D / 2, D / 2, c), box(-W / 2 + t, W / 2 - t, 0, kick, -D / 2, D / 2 - 1.2, c, 0.6)];
    const n = Math.max(2, Math.round((H - kick) / 15));
    for (let i = 0; i < n; i++) {
      const y = kick + ((H - t - kick) * i) / n;
      parts.push(box(-W / 2 + t, W / 2 - t, y, y + t, -D / 2 + 0.5, D / 2 - (i ? 0.4 : 0), c));
    }
    parts.push(box(-W / 2 + t, W / 2 - t, H - t, H, -D / 2, D / 2, c));
    parts.push(box(-W / 2, -W / 2 + t, 0, H, -D / 2, D / 2, c));
    return parts;
  },
  // two doors on a plinth, brass bars
  cabinet(W, D, H, c) {
    const p = 3;
    const r = 0.16;
    const mid = (p + H) / 2;
    const pull = Math.min(5, (H - p) * 0.18);
    const z = D / 2;
    return [
      box(-W / 2 + 1, W / 2 - 1, 0, p, -D / 2 + 1, z - 1.5, c, 0.55),
      {
        ...box(-W / 2, W / 2, p, H, -D / 2, z, c),
        front: [
          { x0: -W / 2 + 0.3, x1: W / 2 - 0.3, y0: p + 0.3, y1: H - 0.3, color: GAP },
          { x0: -W / 2 + 0.3 + r, x1: -r / 2, y0: p + 0.3 + r, y1: H - 0.3 - r, color: c },
          { x0: r / 2, x1: W / 2 - 0.3 - r, y0: p + 0.3 + r, y1: H - 0.3 - r, color: c },
        ],
      },
      box(-2.1, -1.5, mid - pull, mid + pull, z, z + 0.9, BRASS),
      box(1.5, 2.1, mid - pull, mid + pull, z, z + 0.9, BRASS),
    ];
  },
  // not a piece: a kitchen's wall of cabinets (the Start dialog's "Cabinets
  // for a room" beside "One piece of furniture"), a tall pantry at its far
  // end, wall cabinets up to H over a run of drawers and doors under a stone
  // top; W the whole wall, D the bases' depth
  kitchen(W, D, H, c) {
    const x1 = W / 2 - 24;
    const n = across(W - 24, 19);
    const top = 34.5;
    return [
      box(x1 + 1, W / 2 - 1, 0, 3.5, -D / 2 + 1, D / 2 - 1.5, c, 0.55),
      ...body(x1, W / 2, 3.5, H, -D / 2, D / 2, [{ h: 1.7, n: 1, kind: "door" }, { h: 1, n: 1, kind: "door" }], c),
      ...body(-W / 2, x1, 54, H, -D / 2, -D / 2 + 13, [{ h: 1, n, kind: "door" }], c),
      box(-W / 2 + 1, x1, 0, 3.5, -D / 2 + 1, D / 2 - 1.5, c, 0.55),
      ...body(-W / 2, x1, 3.5, top, -D / 2, D / 2, [{ h: 0.3, n }, { h: 1, n, kind: "door" }], c),
      box(-W / 2 - 0.6, x1, top, top + 1.5, -D / 2, D / 2 + 1, STONE),
    ];
  },
  // a slab top on four square legs, a shelf low between them
  table(W, D, H, c) {
    const t = 1.6;
    const l = 2;
    const i = 1.5;
    const legs = [
      [W / 2 - i - l, -D / 2 + i],
      [-W / 2 + i, -D / 2 + i],
      [W / 2 - i - l, D / 2 - i - l],
      [-W / 2 + i, D / 2 - i - l],
    ].map(([x, z]) => box(x, x + l, 0, H - t, z, z + l, c, 0.94));
    return [...legs.slice(0, 2), box(-W / 2 + i + 0.4, W / 2 - i - 0.4, 3.5, 4.3, -D / 2 + i + 0.4, D / 2 - i - 0.4, c, 0.9), ...legs.slice(2), box(-W / 2, W / 2, H - t, H, -D / 2, D / 2, c)];
  },
};

// the light: from the front left and above (as the placeholders')
const LIGHT = (() => {
  const v = [-0.35, 0.6, 0.8];
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
})();

// a camera turned `yaw` degrees round the piece and looking down `pitch`,
// `ppi` pixels an inch at the piece's middle, the floor's middle at
// (cx, floor)
export function camera({ yaw = 30, pitch = 11, dist = 420, ppi, cx, floor, mid = 30 }) {
  const cy = Math.cos((yaw * Math.PI) / 180);
  const sy = Math.sin((yaw * Math.PI) / 180);
  const cp = Math.cos((pitch * Math.PI) / 180);
  const sp = Math.sin((pitch * Math.PI) / 180);
  const f = ppi * dist;
  const turn = ([x, y, z]) => [x * cy + z * sy, y, -x * sy + z * cy];
  const look = ([x, y, z]) => [x, (y - mid) * cp - z * sp, (y - mid) * sp + z * cp];
  // the floor's middle lands at `floor`
  const y0 = (() => {
    const [, y, z] = look([0, 0, 0]);
    return (f / (dist - z)) * y;
  })();
  const at = (p) => {
    const [x, y, z] = look(turn(p));
    const k = f / (dist - z);
    return [cx + x * k, floor + y0 - y * k, z];
  };
  return { at, turn };
}

const rgb = (c, k) => `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join(",")})`;
const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + "Z";

// the six faces of a box, each with its outward normal
function faces(b) {
  const { x0, x1, y0, y1, z0, z1 } = b;
  return [
    { n: [0, 0, 1], p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], front: true },
    { n: [0, 0, -1], p: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]] },
    { n: [-1, 0, 0], p: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
    { n: [1, 0, 0], p: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]] },
    { n: [0, 1, 0], p: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]] },
    { n: [0, -1, 0], p: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]] },
  ];
}

// a shape at a size: its boxes far to near, each as SVG paths ({d, fill,
// stroke}); `lift` raises a box by its index (it drops into place)
export function draw(type, { W, D, H }, color, cam, lift = () => 0) {
  const boxes = [];
  SHAPES[type](W, D, H, color).forEach((b0, i) => {
    const up = lift(i);
    const b = up ? { ...b0, y0: b0.y0 + up, y1: b0.y1 + up } : b0;
    const out = [];
    boxes.push(out);
    for (const f of faces(b)) {
      // a face is seen when its corners go round anticlockwise on the screen
      const pts = f.p.map(cam.at);
      const area = pts.reduce((s, p, i) => {
        const q = pts[(i + 1) % pts.length];
        return s + (p[0] * q[1] - q[0] * p[1]);
      }, 0);
      if (area >= 0) continue;
      const t = cam.turn(f.n);
      const lit = (0.64 + 0.4 * Math.max(0, t[0] * LIGHT[0] + t[1] * LIGHT[1] + t[2] * LIGHT[2])) * b.k;
      out.push({ d: path(pts), fill: rgb(b.color, lit), stroke: rgb(b.color, lit * 0.9) });
      if (f.front && b.front) {
        for (const r of b.front) {
          const z = b.z1 + 0.02;
          const q = [[r.x0, r.y0, z], [r.x1, r.y0, z], [r.x1, r.y1, z], [r.x0, r.y1, z]].map(cam.at);
          const same = r.color === b.color;
          out.push({ d: path(q), fill: same ? rgb(r.color, lit * 1.02) : rgb(r.color, 1), stroke: same ? rgb(r.color, lit) : rgb(r.color, 1) });
        }
      }
    }
  });
  return boxes;
}

// how many pixels an inch fills a stage w × h (its floor h − 34) with a
// piece, as a photo of it would
export function fitOf({ W, D, H }, w, h) {
  const across = W * 0.87 + D * 0.5;
  const up = H * 0.98 + (W * 0.5 + D * 0.87) * 0.19;
  return Math.min((h - 60) / up, (w * 0.84) / across);
}

// the floor under a piece: its footprint's middle and size on screen
export function footprint({ W, D }, cam) {
  const pts = [
    [-W / 2, 0, -D / 2],
    [W / 2, 0, -D / 2],
    [W / 2, 0, D / 2],
    [-W / 2, 0, D / 2],
  ].map(cam.at);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}

// its width measured on the floor in front of it: the line, its ends' ticks
// and where its figure goes
export function widthLine({ W, D }, cam, out = 5) {
  const z = D / 2 + out;
  const a = cam.at([-W / 2, 0, z]);
  const b = cam.at([W / 2, 0, z]);
  const tick = (x) => path([cam.at([x, 0, z - 1.6]), cam.at([x, 0, z + 1.6])]).slice(0, -1);
  return { d: `${path([a, b]).slice(0, -1)}${tick(-W / 2)}${tick(W / 2)}`, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
}

// a line through points in inches, as an SVG path (`close` to shut it)
export function line(pts, cam, close = false) {
  const p = path(pts.map(cam.at));
  return close ? p : p.slice(0, -1);
}

// boxes as outlines (a room's furniture behind a piece): each box's faces
// that are seen, as SVG paths, far to near as given
export function outline(boxes, cam) {
  const out = [];
  for (const b of boxes) {
    for (const f of faces(b)) {
      const pts = f.p.map(cam.at);
      const area = pts.reduce((s, p, i) => {
        const q = pts[(i + 1) % pts.length];
        return s + (p[0] * q[1] - q[0] * p[1]);
      }, 0);
      if (area < 0) out.push(path(pts));
    }
  }
  return out;
}
