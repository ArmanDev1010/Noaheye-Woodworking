// An exploded base cabinet, the way a shop drawing shows how one goes
// together (Home/Testimonials, 12-13): its parts as boxes in inches, each
// pulled out of the cabinet along its own way (the sides out sideways, the
// back behind, the rails up, the drawer and doors to the front), seen from
// the front right and above in a parallel view. The faces are filled with
// the ground, so a part hides the ones behind it, and they're listed far to
// near. Plain JS, so it's worked out once.

const A = (35 * Math.PI) / 180; // turned toward the right
const B = (24 * Math.PI) / 180; // looked at from above
const ca = Math.cos(A);
const sa = Math.sin(A);
const cb = Math.cos(B);
const sb = Math.sin(B);
const SCALE = 10; // drawing units an inch

const project = ([x, y, z]) => [(x * ca - z * sa) * SCALE, ((x * sa + z * ca) * sb - y * cb) * SCALE];
const nearness = ([x, y, z]) => x * sa * cb + z * ca * cb + y * sb;

// [name, box [x0, y0, z0, x1, y1, z1] in the cabinet, its way out, a line along it?]
// (a 30-inch base cabinet: ¾" sides on a 4" kick, a drawer over two doors)
const PARTS = [
  ["back", [0.75, 4.75, 0, 29.25, 34.5, 0.5], [0, 4, -26], true],
  ["rail-back", [0.75, 33.75, 0.5, 29.25, 34.5, 4.5], [0, 17, -8], true],
  ["side-l", [0, 0, 0, 0.75, 34.5, 24], [-24, 0, 0], true],
  ["bottom", [0.75, 4, 0.5, 29.25, 4.75, 24], [0, -11, 0], true],
  ["kick", [0.75, 0, 20, 29.25, 4, 20.75], [0, -13, 12], true],
  ["shelf", [1, 17, 1, 29, 17.75, 22.5], [0, 1, 20], true],
  ["rail-front", [0.75, 33.75, 20, 29.25, 34.5, 24], [0, 17, 8], true],
  ["side-r", [29.25, 0, 0, 30, 34.5, 24], [24, 0, 0], true],
  ["drawer-back", [2, 28.25, 3, 28, 33, 3.6], [0, 5, 30]],
  ["drawer-l", [2, 28.25, 3.6, 2.6, 33, 22.65], [0, 5, 30]],
  ["drawer-bottom", [2.6, 28.25, 3.6, 27.4, 28.75, 22.65], [0, 5, 30], true],
  ["drawer-r", [27.4, 28.25, 3.6, 28, 33, 22.65], [0, 5, 30]],
  ["drawer-box-front", [2, 28.25, 22.65, 28, 33, 23.25], [0, 5, 30]],
  ["drawer-front", [0, 27.9, 24, 30, 34.5, 24.75], [0, 6, 50], true],
  ["drawer-pull", [11, 30.6, 24.75, 19, 31.3, 25.5], [0, 6, 50]],
  ["door-l", [0, 4, 24, 14.9, 27.6, 24.75], [-6, -1, 44], true],
  ["door-l-pull", [12.4, 19.5, 24.75, 13.1, 25.5, 25.5], [-6, -1, 44]],
  ["door-r", [15.1, 4, 24, 30, 27.6, 24.75], [6, -1, 44], true],
  ["door-r-pull", [16.9, 19.5, 24.75, 17.6, 25.5, 25.5], [6, -1, 44]],
];

const r2 = (v) => Math.round(v * 10) / 10;
const middle = (b) => [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2];
const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);

// the three faces seen from the front right and above: top, front, right
function outline([x0, y0, z0, x1, y1, z1]) {
  return [
    [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
    [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]],
  ]
    .map((f) => "M" + f.map((p) => project(p).map(r2).join(" ")).join("L") + "Z")
    .join("");
}

function build() {
  const parts = PARTS.map(([name, box, way]) => {
    const out = [...plus(box.slice(0, 3), way), ...plus(box.slice(3), way)];
    const [dx, dy] = project(way);
    return { name, d: outline(out), near: nearness(middle(out)), dx: r2(dx), dy: r2(dy) };
  }).sort((a, b) => a.near - b.near);
  // the dash-dot lines: from the part's place in the cabinet to a little past where it is
  const ways = PARTS.filter((p) => p[3]).map(([name, box, way]) => {
    const m = middle(box);
    return { name, d: `M${project(m).map(r2).join(" ")}L${project(plus(m, way, 1.14)).map(r2).join(" ")}` };
  });
  // the box round it all
  const pts = parts.flatMap((p) => p.d.match(/-?\d+(\.\d+)?/g).map(Number));
  const xs = pts.filter((_, i) => i % 2 === 0);
  const ys = pts.filter((_, i) => i % 2 === 1);
  const x0 = Math.floor(Math.min(...xs)) - 12;
  const y0 = Math.floor(Math.min(...ys)) - 12;
  const w = Math.ceil(Math.max(...xs)) - x0 + 12;
  const h = Math.ceil(Math.max(...ys)) - y0 + 12;
  return { parts, ways, viewBox: `${x0} ${y0} ${w} ${h}`, w, h };
}

export const CABINET = build();
