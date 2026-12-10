// The kitchen the homepage hero builds (scene.js): his white and charcoal
// kitchen (public/images/jobs/white-charcoal-kitchen.jpg, from the photos he
// sent through Dropbox, 12-10), sized from the photo (12-10: the camera and
// the sizes solved together from edges and corners read off it, see PHOTO in
// scene.js). An L and an island: along the left wall, charcoal handleless
// drawers, a range under a charcoal hood and white wall cabinets to the
// ceiling; along the back wall, the sink under the window, wall cabinets,
// the fridge in its column and a charcoal tall; white stone with a waterfall
// at the run's end; the island with waterfalls at both ends and a seating
// overhang on its far side, three pendants over it.
//
// Inches. x along the left wall from the run's near end (its waterfall), to
// the back wall at x BACK; y up from the floor; z out from the left wall
// (the wall is z 0). A box is { x0, x1, y0, y1, z0, z1 }.

export const T = 0.75; // a cabinet's panels, 3/4" plywood
const GAP = 0.2; // the reveal between fronts
export const CEILING = 101.7;
export const BACK = 224.55;

export const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });

// The runs. A box in a run's own terms: u along it, y up, w out from its
// back (`at`): the left wall's face +z, the back wall's -x; the island's
// cabinets face the left run (-z), so the side the camera sees is their back.
export const OUT = { left: [0, 0, 1], back: [-1, 0, 0], island: [0, 0, -1] };
const ALONG = { left: [1, 0, 0], back: [0, 0, 1], island: [1, 0, 0] };
function inRun(run, at, [u0, u1], [y0, y1], [w0, w1]) {
  if (run === "left") return box(u0, u1, y0, y1, at + w0, at + w1);
  if (run === "back") return box(at - w1, at - w0, y0, y1, u0, u1);
  return box(u0, u1, y0, y1, at - w1, at - w0);
}

// the stone: 1½" counters, the waterfalls and the island's top 1⅞"
const COUNTER_Y = [34.48, 36];
const COUNTER_D = 25.5;
const ISLAND = { x0: 12.2, x1: 127.65, z0: 66.85, z1: 118.1, top: 36.55, slab: 1.9 };
const ISLAND_BACK = 102.55; // its cabinets' back, under the overhang
const RANGE = [132.5, 168.5];

const BASE = { y: [0.5, 33.7], d: 23.75 };
const UPPER = { d: 13 };
// the drawers (two, the lit-less channels as their pulls) and the channels
const DRAWERS = [
  [0.8, 17.7],
  [19, 33.7],
];
const CHANNELS = [
  [17.7, 19],
  [33.7, COUNTER_Y[0]],
];

const LEFT_BASE = [
  [-3.4, 29.3],
  [29.3, 63.7],
  [63.7, 98.1],
  [98.1, RANGE[0]],
  [RANGE[1], BACK],
];
const LEFT_UPPERS = [
  [-5.3, 40.25],
  [40.25, 85.5],
  [85.5, 130.9],
];
const HOOD = [130.9, 166.8];
const RIGHT_UPPERS = [
  [169.8, 205.7],
  [205.7, BACK],
];
const BACK_BASE = [
  [24.5, 49.5],
  [49.5, 79.5],
  [79.5, 103.5],
];
const RUN_END = 105.4; // where the back counter meets the fridge's column
const BACK_UPPER = { u: [76, RUN_END], y: [53, 98.9], split: 79.1 };
const FRIDGE = { u: [107.2, 142.5], top: 72 };
const COLUMN = { u: [RUN_END, 144.2], y: [72.6, 96.1], d: 24.25 };
const TALL = { u: [144.2, 168.2], y: [0.5, 96.1] };
const ISLAND_UNITS = [
  [ISLAND.x0 + ISLAND.slab, 51.3],
  [51.3, 88.5],
  [88.5, ISLAND.x1 - ISLAND.slab],
];

// When a cabinet's turn comes in each pass, 0-1: along the left wall from
// its near end, round the corner along the back wall, then the island; a
// wall cabinet just after the base cabinet under it.
const PATH = BACK + 170 + 115;
const turnOf = (run, u0, kind) => {
  const s = run === "left" ? u0 + 5.3 : run === "back" ? BACK + u0 : BACK + 170 + u0;
  return Math.min(1, Math.max(0, (s + (kind === "upper" ? 14 : 0)) / PATH));
};

// The boxes, each made of its panels as they're cut: the back, the two
// sides, the bottom, the top and the shelves. `from` is where a panel waits
// once it's cut, before it closes in: the sides out to either side, the
// bottom and shelves out in front, the top above.
const cabinet = (run, at, u, y, d, kind, shelves = []) => ({ run, at, u, y, d, kind, shelves });
export const CABINETS = [
  ...LEFT_BASE.map((u) => cabinet("left", 0, u, BASE.y, BASE.d, "base")),
  ...LEFT_UPPERS.map((u) => cabinet("left", 0, u, [56.5, CEILING], UPPER.d, "upper", [77.9])),
  ...RIGHT_UPPERS.map((u) => cabinet("left", 0, u, [56.4, CEILING], UPPER.d, "upper", [74.2])),
  ...BACK_BASE.map((u) => cabinet("back", BACK, u, BASE.y, BASE.d, "base")),
  cabinet("back", BACK, BACK_UPPER.u, [BACK_UPPER.y[0], CEILING], 12.25, "upper", [BACK_UPPER.split]),
  cabinet("back", BACK, COLUMN.u, [COLUMN.y[0], CEILING], COLUMN.d, "upper"),
  cabinet("back", BACK, TALL.u, [TALL.y[0], CEILING], BASE.d, "tall", [24, 48, 72]),
  ...ISLAND_UNITS.map((u) => cabinet("island", ISLAND_BACK, u, [0.5, ISLAND.top - ISLAND.slab], ISLAND_BACK - ISLAND.z0, "base")),
].map((c) => ({ ...c, b: inRun(c.run, c.at, c.u, c.y, [0, c.d]), turn: turnOf(c.run, c.u[0], c.kind), panels: panelsOf(c) }));

function panelsOf({ run, at, u: [u0, u1], y: [y0, y1], d, shelves }) {
  const B = (u, y, w) => inRun(run, at, u, y, w);
  const off = (du, dy, dw) => ALONG[run].map((a, i) => a * du + OUT[run][i] * dw + (i === 1 ? dy : 0));
  return [
    { box: B([u0 + T, u1 - T], [y0 + T, y1 - T], [0, 0.5]), from: [0, 0, 0] },
    { box: B([u0, u0 + T], [y0, y1], [0, d]), from: off(-9, 0, 0) },
    { box: B([u1 - T, u1], [y0, y1], [0, d]), from: off(9, 0, 0) },
    { box: B([u0 + T, u1 - T], [y0, y0 + T], [0.5, d]), from: off(0, 0, 14) },
    { box: B([u0 + T, u1 - T], [y1 - T, y1], [0.5, d]), from: off(0, 10, 0) },
    ...shelves.map((y) => ({ box: B([u0 + T, u1 - T], [y, y + T], [0.5, d - 1.5]), from: off(0, 0, 16) })),
  ];
}

// The fronts, in the order they go on, each with the way it faces (`n`).
// `look`: white (the wall cabinets), charcoal (the drawers, the tall, the
// island's panels), fridge (its black glass). `sure`: its outline is where
// the photo has it (read off it, not supposed), so it's drawn over the photo.
const front = (run, at, d, [u0, u1], y, look, turn, extra = {}) => ({
  box: inRun(run, at, [u0 + GAP / 2, u1 - GAP / 2], y, [d, d + T]),
  n: OUT[run],
  look,
  turn,
  ...extra,
});
const drawers = (run, at, u, turn, sure) => DRAWERS.map((y, i) => front(run, at, BASE.d, u, y, "charcoal", turn + i * 0.02, { sure }));

export const FRONTS = [
  ...LEFT_BASE.flatMap((u, i) => drawers("left", 0, [u[0], i === 4 ? BACK - COUNTER_D : u[1]], turnOf("left", u[0]), i === 0)),
  ...LEFT_UPPERS.flatMap((u) => {
    const turn = turnOf("left", u[0], "upper");
    return [
      front("left", 0, UPPER.d, u, [56.5, 77.85], "white", turn, { sure: true }),
      front("left", 0, UPPER.d, u, [77.95, 96.65], "white", turn + 0.02, { sure: true }),
      front("left", 0, UPPER.d, u, [96.75, CEILING], "white", turn + 0.04, { sure: true }),
    ];
  }),
  ...(() => {
    const turn = turnOf("left", RIGHT_UPPERS[0][0], "upper");
    const [a, b] = RIGHT_UPPERS;
    return [
      front("left", 0, UPPER.d, a, [56.4, 74.15], "white", turn, { sure: true }),
      front("left", 0, UPPER.d, a, [74.25, 96.75], "white", turn + 0.02, { sure: true }),
      front("left", 0, UPPER.d, b, [56.4, 96.75], "white", turn + 0.03),
      front("left", 0, UPPER.d, [a[0], b[1]], [96.85, CEILING], "white", turn + 0.04),
    ];
  })(),
  ...BACK_BASE.flatMap((u, i) =>
    i === 2 ? [front("back", BACK, BASE.d, u, [0.8, 33.7], "charcoal", turnOf("back", u[0]))] : drawers("back", BACK, u, turnOf("back", u[0]), false),
  ),
  // the filler where the back run meets the fridge's column
  front("back", BACK, BASE.d, [BACK_BASE[2][1], RUN_END], [0.8, 33.7], "charcoal", turnOf("back", BACK_BASE[2][1])),
  ...(() => {
    const turn = turnOf("back", BACK_UPPER.u[0], "upper");
    return [
      front("back", BACK, 12.25, BACK_UPPER.u, [BACK_UPPER.y[0], BACK_UPPER.split - 0.05], "white", turn),
      front("back", BACK, 12.25, BACK_UPPER.u, [BACK_UPPER.split + 0.05, BACK_UPPER.y[1]], "white", turn + 0.02),
      front("back", BACK, 12.25, BACK_UPPER.u, [BACK_UPPER.y[1] + 0.1, CEILING], "white", turn + 0.04),
    ];
  })(),
  ...(() => {
    const turn = turnOf("back", FRIDGE.u[0]);
    const mid = (FRIDGE.u[0] + FRIDGE.u[1]) / 2;
    return [
      front("back", BACK, 34, [FRIDGE.u[0], FRIDGE.u[1]], [0.5, 27.8], "fridge", turn),
      front("back", BACK, 34, [FRIDGE.u[0], FRIDGE.u[1]], [28, 36.1], "fridge", turn + 0.02),
      front("back", BACK, 34, [FRIDGE.u[0], mid], [36.3, FRIDGE.top], "fridge", turn + 0.04),
      front("back", BACK, 34, [mid, FRIDGE.u[1]], [36.3, FRIDGE.top], "fridge", turn + 0.05),
      front("back", BACK, COLUMN.d, COLUMN.u, [COLUMN.y[0] + 0.1, COLUMN.y[1]], "white", turn + 0.03),
      front("back", BACK, COLUMN.d, COLUMN.u, [COLUMN.y[1] + 0.1, CEILING], "white", turn + 0.05),
    ];
  })(),
  ...(() => {
    const turn = turnOf("back", TALL.u[0], "tall");
    return [
      front("back", BACK, BASE.d, TALL.u, [TALL.y[0] + 0.3, 47.9], "charcoal", turn),
      front("back", BACK, BASE.d, TALL.u, [48.1, TALL.y[1]], "charcoal", turn + 0.02),
      front("back", BACK, BASE.d, TALL.u, [TALL.y[1] + 0.1, CEILING], "charcoal", turn + 0.03),
    ];
  })(),
  // the island's far side: its cabinets' finished back, two panels under the
  // overhang (its drawers face the left run, out of the photo)
  ...[
    [ISLAND.x0 + ISLAND.slab, 74.8],
    [74.8, ISLAND.x1 - ISLAND.slab],
  ].map(([u0, u1], i) => ({
    box: box(u0 + GAP / 2, u1 - GAP / 2, 0.5, ISLAND.top - ISLAND.slab, ISLAND_BACK, ISLAND_BACK + T),
    n: [0, 0, 1],
    look: "charcoal",
    turn: turnOf("island", u0) + i * 0.03,
    sure: true,
  })),
];

// What goes on with the fronts: the bands over the fronts to the ceiling are
// fronts above; here the channels' recesses (the drawers' pulls), the hood
// and the shadowed liner under it, the range, the fridge's body and the
// fridge column's side beside it.
export const TRIM = [
  ...LEFT_BASE.flatMap(([u0, u1]) => CHANNELS.map((y) => ({ box: inRun("left", 0, [u0 + T, u1 - T], y, [BASE.d - 2.5, BASE.d]), look: "channel" }))),
  ...BACK_BASE.slice(0, 2).flatMap(([u0, u1]) => CHANNELS.map((y) => ({ box: inRun("back", BACK, [u0 + T, u1 - T], y, [BASE.d - 2.5, BASE.d]), look: "channel" }))),
  { box: box(HOOD[0], HOOD[1], 67, CEILING, 0, 16.8), look: "hood" },
  { box: box(HOOD[0], HOOD[1], 56.5, 67, 0, 10), look: "liner" },
  { box: box(RANGE[0], RANGE[1], 0.5, 35.9, 0, 25), look: "range" },
  { box: box(RANGE[0], RANGE[1], 31, 36.6, 25, 26.6), look: "range" },
  { box: box(RANGE[0] + 0.5, RANGE[1] - 0.5, 35.9, 37, 1.5, 24.5), look: "grate" },
  { box: inRun("back", BACK, FRIDGE.u, [0.5, FRIDGE.top], [2, 34]), look: "fridge" },
  { box: inRun("back", BACK, [RUN_END, RUN_END + T], [0.5, COLUMN.y[0]], [0, COLUMN.d + T]), look: "charcoal" },
];

// The stone: the counters, the near end's waterfall, the island's top and
// its two waterfalls, the backsplashes (the left wall's under the wall
// cabinets; the back wall's under the window and beside it). A waterfall
// runs up to the top's surface (its end one face, as the stone is mitred:
// two faces meeting would draw a hairline between them).
export const COUNTERS = [
  box(-5.3, RANGE[0], ...COUNTER_Y, 0, COUNTER_D),
  box(RANGE[1], BACK, ...COUNTER_Y, 0, COUNTER_D),
  box(BACK - COUNTER_D, BACK, ...COUNTER_Y, COUNTER_D, RUN_END),
  box(-5.3, -3.4, 0, COUNTER_Y[1], 0, COUNTER_D),
];
export const ISLAND_STONE = [
  box(ISLAND.x0, ISLAND.x1, ISLAND.top - ISLAND.slab, ISLAND.top, ISLAND.z0, ISLAND.z1),
  box(ISLAND.x0, ISLAND.x0 + ISLAND.slab, 0, ISLAND.top, ISLAND.z0, ISLAND.z1),
  box(ISLAND.x1 - ISLAND.slab, ISLAND.x1, 0, ISLAND.top, ISLAND.z0, ISLAND.z1),
];
const WINDOW = { z: [15.5, 81], y: [47.2, 87.4] };
export const SPLASHES = [
  box(-5.3, BACK, COUNTER_Y[1], 56.5, 0, 0.4),
  box(BACK - 0.4, BACK, COUNTER_Y[1], WINDOW.y[0], 0.4, RUN_END),
  box(BACK - 0.4, BACK, WINDOW.y[0], 56.4, 0.4, WINDOW.z[0]),
  box(BACK - 0.4, BACK, WINDOW.y[0], BACK_UPPER.y[0], WINDOW.z[1], RUN_END),
];

// The window over the sink (its far side behind the wall cabinets): the
// frame, the glass, the slider's middle and the grilles.
export const WINDOW_PANE = {
  frame: box(BACK - 0.6, BACK, WINDOW.y[0], WINDOW.y[1], WINDOW.z[0], WINDOW.z[1]),
  glass: { y: [49.5, 85], z: [19.7, 77] },
  stiles: [48.3],
  bars: { y: [59.4, 71.3], z: [34, 62.6] },
};

// The pendants over the island: a crystal rod lit from inside, its black
// cap, the wire to the ceiling.
export const PENDANTS = [40.8, 78.9, 115.7].map((x) => ({ x, z: 83.2, crystal: [70, 80.3], cap: [80.3, 90] }));

// The sizes the drawing's dimensions give.
export const SIZE = { island: ISLAND, run: [-5.3, BACK], counter: COUNTER_Y[1] };
