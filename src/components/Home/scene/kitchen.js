// The kitchen the homepage hero builds (scene.js): his walnut chevron
// kitchen (public/images/jobs/walnut-chevron-kitchen.jpg), sized from the
// photo (12-05: the camera and the sizes solved together from points read
// off it, see PHOTO in scene.js). Four walnut wall cabinet doors laid in a
// chevron, a black stone counter and backsplash, three matte gray
// handleless base cabinets with lit channels, a gray tall at the right end,
// between a side wall on the left and the tall.
//
// Inches. x along the wall, left to right (0 at the side wall); y up from
// the floor; z out from the wall (the wall is z 0, the camera stands at
// +z). A box is { x0, x1, y0, y1, z0, z1 }.

export const T = 0.75; // a cabinet's panels, 3/4" plywood
const GAP = 0.2; // the reveal between fronts
export const CEILING = 109;
export const RUN_END = 68.75; // where the base run meets the tall

export const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });

const RUN = [
  [0, 20.5],
  [20.5, 50.5],
  [50.5, RUN_END],
];
const UPPERS = [
  [0, 27],
  [27, 54],
];
const TALL_X = [RUN_END, RUN_END + 24];
const BASE = { y0: 0.5, y1: 33.25, d: 24 };
const UPPER = { y0: 61.5, y1: 104, d: 13 };
const TALL = { y0: 0, y1: CEILING, d: 24 };
const COUNTER_Y = [35, 36.25];
// the channels: one under the counter, one between the drawers
const CHANNELS = [
  [BASE.y1, COUNTER_Y[0]],
  [25.25, 26.75],
];

// when a cabinet's turn comes in each pass, 0-1: left to right, a wall
// cabinet just after the base cabinet under it, the tall last
const turn = (x0, kind) => Math.min(1, (x0 + (kind === "upper" ? 8 : 0)) / 70);

// The boxes, each made of its panels as they're cut: the back, the two
// sides, the bottom, the top and the shelves. `from` is where a panel waits
// once it's cut, before it closes in: the sides out to either side, the
// bottom and shelves out in front, the top above.
export const CABINETS = [
  ...RUN.map(([x0, x1]) => ({ kind: "base", x0, x1, ...BASE, shelves: [] })),
  ...UPPERS.map(([x0, x1]) => ({ kind: "upper", x0, x1, ...UPPER, shelves: [83] })),
  { kind: "tall", x0: TALL_X[0], x1: TALL_X[1], ...TALL, shelves: [30, 56, 82] },
].map((c) => ({ ...c, turn: turn(c.x0, c.kind), panels: panelsOf(c) }));

function panelsOf({ x0, x1, y0, y1, d, shelves }) {
  return [
    { box: box(x0 + T, x1 - T, y0 + T, y1 - T, 0, 0.5), from: [0, 0, 0] },
    { box: box(x0, x0 + T, y0, y1, 0, d), from: [-9, 0, 0] },
    { box: box(x1 - T, x1, y0, y1, 0, d), from: [9, 0, 0] },
    { box: box(x0 + T, x1 - T, y0, y0 + T, 0.5, d), from: [0, 0, 14] },
    { box: box(x0 + T, x1 - T, y1 - T, y1, 0.5, d), from: [0, 10, 0] },
    ...shelves.map((y) => ({ box: box(x0 + T, x1 - T, y, y + T, 0.5, d - 1.5), from: [0, 0, 16] })),
  ];
}

// The fronts, in the order they go on. `look`: matte (the base cabinets'
// gray), walnut (the wall cabinets, `grain` -1 or 1 so each pair meets in a
// V), tall (the tall's lighter gray).
const front = (x0, x1, y0, y1, z, look, turn, extra = {}) => ({
  box: box(x0 + GAP / 2, x1 - GAP / 2, y0, y1, z, z + T),
  look,
  turn,
  ...extra,
});

export const FRONTS = [
  ...RUN.flatMap(([x0, x1], i) => [
    // a deep drawer, the lit channel, a shallow drawer, the channel under
    // the counter (handleless: the channels are the pulls); the middle
    // cabinet's deep drawer is two, with a finger gap between
    ...(i === 1
      ? [front(x0, x1, BASE.y0, 17.9, BASE.d, "matte", turn(x0, "base")), front(x0, x1, 18.6, CHANNELS[1][0], BASE.d, "matte", turn(x0, "base") + 0.015)]
      : [front(x0, x1, BASE.y0, CHANNELS[1][0], BASE.d, "matte", turn(x0, "base"))]),
    front(x0, x1, CHANNELS[1][1], BASE.y1, BASE.d, "matte", turn(x0, "base") + 0.03),
  ]),
  ...UPPERS.flatMap(([x0, x1]) => {
    const xm = (x0 + x1) / 2;
    return [
      front(x0, xm, UPPER.y0 + 0.25, UPPER.y1 - 0.25, UPPER.d, "walnut", turn(x0, "upper"), { grain: -1 }),
      front(xm, x1, UPPER.y0 + 0.25, UPPER.y1 - 0.25, UPPER.d, "walnut", turn(x0, "upper") + 0.03, { grain: 1 }),
    ];
  }),
  front(TALL_X[0], TALL_X[1], TALL.y0 + 0.5, 54.9, TALL.d, "tall", turn(TALL_X[0])),
  front(TALL_X[0], TALL_X[1], 55.1, TALL.y1 - 0.5, TALL.d, "tall", turn(TALL_X[0]) + 0.03),
];

// What goes on with the fronts: the band over the wall cabinets up to the
// ceiling, and the channels' recesses (the lit lines run in them).
export const TRIM = [
  { box: box(0, TALL_X[0], UPPER.y1, CEILING, 0, UPPER.d + T), look: "soffit" },
  ...CHANNELS.map(([y0, y1]) => ({ box: box(0, RUN_END, y0, y1, 20, BASE.d), look: "channel" })),
];

export const COUNTER = box(0, RUN_END, COUNTER_Y[0], COUNTER_Y[1], 0, BASE.d + T + 0.75);
export const SPLASH = box(0, RUN_END, COUNTER_Y[1], UPPER.y0, 0, 0.3);

// The lights: one strip in each channel, at its front, along the run.
export const LEDS = [
  { a: [0.5, 34.75, 23.75], b: [RUN_END - 0.5, 34.75, 23.75] },
  { a: [0.5, 26, 23.75], b: [RUN_END - 0.5, 26, 23.75] },
];

// The whole kitchen's outline for the drawing's dimensions.
export const SIZE = { width: TALL_X[1], height: CEILING, counter: COUNTER_Y[1], upper: UPPER, base: BASE };
