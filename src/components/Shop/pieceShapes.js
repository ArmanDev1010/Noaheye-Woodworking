// Pieces of furniture drawn in perspective as flat shaded boxes, for the
// shop's "Made to your measure" tile (Shop/CustomTile, 12-23) and its wide
// banner (Shop/CustomBanner, where they stand in their room): the same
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
};
const BRASS = [196, 158, 92];
const GAP = [34, 28, 24]; // the shade between doors and round them

export const box = (x0, x1, y0, y1, z0, z1, color, k = 1) => ({ x0, x1, y0, y1, z0, z1, color, k });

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
