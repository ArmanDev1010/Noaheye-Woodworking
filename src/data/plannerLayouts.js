// Ready layouts the 3D planner can start from (12-18, the user's point 4:
// "for it to be easier… if it's a kitchen or a bath or something else").
// /design asks what they're designing, then shows these as little models
// (Design/PlannerStart); the one picked goes into the planner through its
// bridge's startFrom (scripts/planner-bridge.js), and every size, cabinet,
// window and door can be changed after.
//
// In the planner's own terms (planner/source.html): a room is drawn in
// inches with y down; its walls go A (top, left to right), B (right, top
// to bottom), C (bottom, right to left), D (left, bottom to top), and a
// cabinet's `x` is measured along its wall from the wall's start. An
// island's front side is 1000 (ISL). Sizes are his catalogue's (TYPES and
// KINDS): depth D, height H, how high it starts (elev). Where two runs meet
// in a corner, the first runs to the corner and the second starts past its
// depth (25″ for base and tall, 13″ for wall cabinets), as in his demo.
// Checked in the planner: nothing overlaps (its overlaps() is empty).
// Only for the cards' models (the planner has neither): `tops`, a desk's
// top over its drawers and knee space; `gaps`, where the washer and dryer
// go.

const ISL = 1000;
const KIND = {
  base: { D: 24.875, H: 34.5, elev: 0 },
  wall: { D: 12.875, H: 36, elev: 57 },
  tall: { D: 24.875, H: 90, elev: 0 },
};
// his types with sizes of their own
const SIZE = {
  fridge: { D: 30, H: 70, elev: 0 },
  range: { D: 26, H: 36, elev: 0 },
  hood: { D: 20, H: 18, elev: 66 },
  wfridge: { D: 24, H: 21, elev: 72 },
  vsink: { D: 21, H: 32.5, elev: 0 },
  vdraw: { D: 21, H: 32.5, elev: 0 },
  vfloat: { D: 21, H: 20.5, elev: 12 },
  vlinen: { D: 15, H: 84, elev: 0 },
  vtoilet: { D: 8, H: 30, elev: 54 },
  mirror: { D: 1, H: 30, elev: 40 },
  cdbl: { D: 24, H: 90, elev: 0 },
  clong: { D: 24, H: 90, elev: 0 },
  cdrw: { D: 24, H: 90, elev: 0 },
  cshelf: { D: 24, H: 90, elev: 0 },
};
const part = (kind) => (type, wall, x, W, more = {}) => ({ type, wall, x, W, ...KIND[kind], ...SIZE[type], ...more });
const b = part("base");
const u = part("wall");
const t = part("tall");
const win = (wall, x, W = 36) => ({ kind: "window", wall, x, W, H: 40, sill: 42 });
const door = (wall, x, W = 32) => ({ kind: "door", wall, x, W, H: 80, sill: 0 });

// a desk's drawers (30″, a desk's height) and a low console's
const DESK = { H: 30 };
const LOW = { H: 24 };
const FLOAT = { H: 18, legs: 0, elev: 14 };
const BRIDGE = { H: 15, elev: 78 };

export const PLANNER_LAYOUTS = {
  kitchen: [
    {
      id: "one-wall",
      name: "One wall",
      line: "Everything along one wall",
      w: 192,
      d: 120,
      cabs: [
        t("tall", 0, 0, 24),
        t("fridge", 0, 24, 36),
        u("wfridge", 0, 24, 36),
        b("base3", 0, 60, 18),
        b("range", 0, 78, 30),
        u("hood", 0, 78, 30),
        b("base4", 0, 108, 24),
        b("sink", 0, 132, 36),
        b("dw", 0, 168, 24),
        u("wall", 0, 60, 18),
        u("wall", 0, 108, 24),
        u("wall", 0, 168, 24),
      ],
      openings: [win(0, 132), door(2, 120)],
    },
    {
      id: "galley",
      name: "Galley",
      line: "Two runs facing each other",
      w: 168,
      d: 102,
      cabs: [
        t("tall", 0, 0, 24),
        t("fridge", 0, 24, 36),
        u("wfridge", 0, 24, 36),
        b("base3", 0, 60, 24),
        b("sink", 0, 84, 36),
        b("dw", 0, 120, 24),
        b("door", 0, 144, 24),
        u("wall", 0, 60, 24),
        u("wall", 0, 120, 24),
        u("wall", 0, 144, 24),
        b("base4", 2, 0, 24),
        b("ddoor", 2, 24, 30),
        b("range", 2, 54, 30),
        u("hood", 2, 54, 30),
        b("base3", 2, 84, 24),
        b("door", 2, 108, 36),
        b("base2", 2, 144, 24),
        u("wall", 2, 0, 24),
        u("wall", 2, 24, 30),
        u("wall", 2, 84, 24),
        u("wall", 2, 108, 36),
        u("wall", 2, 144, 24),
      ],
      openings: [win(0, 84), door(3, 35)],
    },
    {
      id: "l-shape",
      name: "L-shape",
      line: "Two walls meeting in a corner",
      w: 168,
      d: 144,
      cabs: [
        t("tall", 0, 0, 24),
        t("fridge", 0, 24, 36),
        u("wfridge", 0, 24, 36),
        b("base3", 0, 60, 18),
        b("sink", 0, 78, 36),
        b("dw", 0, 114, 24),
        b("door", 0, 138, 30),
        u("wall", 0, 60, 18),
        u("wall", 0, 114, 24),
        u("wall", 0, 138, 30),
        b("base4", 1, 25, 18),
        b("range", 1, 43, 30),
        u("hood", 1, 43, 30),
        b("base3", 1, 73, 18),
        b("door", 1, 91, 24),
        u("wall", 1, 13, 30),
        u("wall", 1, 73, 24),
      ],
      openings: [win(0, 78), door(2, 40)],
    },
    {
      id: "l-island",
      name: "L-shape with an island",
      line: "Two walls and an island to work at",
      w: 192,
      d: 162,
      islands: [{ slot: 0, cx: 92, cy: 100, ang: 0, L: 96 }],
      cabs: [
        t("tall", 0, 0, 24),
        t("fridge", 0, 24, 36),
        u("wfridge", 0, 24, 36),
        b("base3", 0, 60, 18),
        b("sink", 0, 78, 36),
        b("dw", 0, 114, 24),
        b("door", 0, 138, 30),
        b("base4", 0, 168, 24),
        u("wall", 0, 114, 24),
        u("wall", 0, 138, 30),
        u("wall", 0, 168, 24),
        b("base4", 1, 25, 18),
        b("range", 1, 43, 30),
        u("hood", 1, 43, 30),
        b("base3", 1, 73, 18),
        b("door", 1, 91, 24),
        u("wall", 1, 13, 30),
        u("wall", 1, 73, 24),
        u("wall", 1, 97, 18),
        b("base4", ISL, 0, 24),
        b("door", ISL, 24, 36),
        b("base3", ISL, 60, 36),
      ],
      openings: [win(0, 78), door(3, 20)],
    },
    {
      id: "u-shape",
      name: "U-shape",
      line: "Cabinets on three walls",
      w: 144,
      d: 132,
      cabs: [
        b("base4", 0, 0, 24),
        b("door", 0, 24, 18),
        b("sink", 0, 42, 36),
        b("dw", 0, 78, 24),
        b("base3", 0, 102, 18),
        b("door", 0, 120, 24),
        u("wall", 0, 0, 24),
        u("wall", 0, 24, 18),
        u("wall", 0, 78, 24),
        u("wall", 0, 102, 18),
        u("wall", 0, 120, 24),
        b("base3", 1, 25, 24),
        b("range", 1, 49, 30),
        u("hood", 1, 49, 30),
        b("base4", 1, 79, 24),
        u("wall", 1, 13, 36),
        u("wall", 1, 79, 24),
        t("tall", 3, 10, 24),
        t("fridge", 3, 34, 36),
        u("wfridge", 3, 34, 36),
        b("base3", 3, 70, 18),
        b("door", 3, 88, 18),
        u("wall", 3, 70, 18),
        u("wall", 3, 88, 18),
      ],
      openings: [win(0, 42), door(2, 47)],
    },
  ],
  vanity: [
    {
      id: "single",
      name: "Single vanity",
      line: "A sink between two drawer stacks",
      w: 72,
      d: 60,
      open: [2],
      cabs: [b("vdraw", 0, 0, 18), b("vsink", 0, 18, 36), b("vdraw", 0, 54, 18), u("mirror", 0, 21, 30)],
      openings: [],
    },
    {
      id: "double",
      name: "Double vanity",
      line: "Two sinks, drawers between them",
      w: 108,
      d: 72,
      open: [2],
      cabs: [b("vsink", 0, 6, 36), b("vdraw", 0, 42, 24), b("vsink", 0, 66, 36), u("mirror", 0, 9, 30), u("mirror", 0, 69, 30)],
      openings: [],
    },
    {
      id: "floating",
      name: "Floating, with a linen tower",
      line: "Off the floor, a tower for towels",
      w: 96,
      d: 72,
      open: [2],
      cabs: [t("vlinen", 0, 0, 18), b("vfloat", 0, 24, 48), u("mirror", 0, 30, 36), u("vtoilet", 0, 72, 24)],
      openings: [],
    },
  ],
  closet: [
    {
      id: "reach-in",
      name: "Reach-in",
      line: "One wall behind closet doors",
      w: 96,
      d: 30,
      open: [2],
      cabs: [t("cdrw", 0, 0, 24), t("cdbl", 0, 24, 36), t("clong", 0, 60, 36)],
      openings: [],
    },
    {
      id: "walk-in-l",
      name: "Walk-in, two walls",
      line: "Hanging and drawers round a corner",
      w: 96,
      d: 96,
      cabs: [t("cdbl", 0, 0, 36), t("cdrw", 0, 36, 24), t("cdbl", 0, 60, 36), t("cshelf", 1, 24, 24), t("clong", 1, 48, 36)],
      openings: [door(2, 40)],
    },
    {
      id: "walk-in-u",
      name: "Walk-in, three walls",
      line: "Storage on every wall but the door's",
      w: 120,
      d: 108,
      cabs: [
        t("cshelf", 0, 0, 24),
        t("cdbl", 0, 24, 36),
        t("cdrw", 0, 60, 24),
        t("cdbl", 0, 84, 36),
        t("clong", 1, 24, 36),
        t("cshelf", 1, 60, 24),
        t("cshelf", 3, 24, 24),
        t("clong", 3, 48, 36),
      ],
      openings: [door(2, 44)],
    },
  ],
  laundry: [
    {
      id: "side-by-side",
      name: "Washer and dryer side by side",
      line: "Cabinets over them, a sink beside",
      w: 132,
      d: 84,
      cabs: [t("tall1", 0, 0, 24), b("sinkA", 0, 80, 34), b("base3", 0, 114, 18), u("wall", 0, 24, 28), u("wall", 0, 52, 28), u("wall", 0, 80, 34), u("wall", 0, 114, 18)],
      openings: [door(2, 50)],
      gaps: [{ wall: 0, x: 24, W: 56, label: "Washer & dryer" }],
    },
    {
      id: "folding",
      name: "With a folding counter",
      line: "The machines, a sink and a long counter",
      w: 120,
      d: 96,
      cabs: [t("tall1", 0, 0, 24), u("wall", 0, 24, 28), u("wall", 0, 52, 28), b("base3", 1, 0, 24), b("sinkA", 1, 24, 33), b("door", 1, 57, 24), u("wall", 1, 0, 24), u("wall", 1, 24, 33), u("wall", 1, 57, 24)],
      openings: [door(2, 44)],
      gaps: [{ wall: 0, x: 24, W: 56, label: "Washer & dryer" }],
    },
  ],
  office: [
    {
      id: "desk-wall",
      name: "A desk wall",
      line: "Drawers each side, shelves over the desk",
      w: 132,
      d: 120,
      cabs: [
        t("tall1", 0, 0, 24),
        b("base3", 0, 24, 18, DESK),
        b("base3", 0, 90, 18, DESK),
        t("tall1", 0, 108, 24),
        u("wall", 0, 24, 18),
        u("wopen", 0, 42, 24),
        u("wopen", 0, 66, 24),
        u("wall", 0, 90, 18),
      ],
      openings: [win(1, 42), door(2, 40)],
      tops: [{ wall: 0, x: 24, W: 84, at: 30 }],
    },
    {
      id: "desk-books",
      name: "Desk and bookshelves",
      line: "A desk on one wall, shelves on the next",
      w: 132,
      d: 120,
      cabs: [
        b("base3", 0, 12, 18, DESK),
        b("base3", 0, 78, 18, DESK),
        u("wopen", 0, 30, 24),
        u("wopen", 0, 54, 24),
        b("bopen", 3, 25, 30),
        b("bopen", 3, 55, 30),
        u("wopen", 3, 25, 30),
        u("wopen", 3, 55, 30),
      ],
      openings: [win(1, 42), door(2, 30)],
      tops: [{ wall: 0, x: 12, W: 84, at: 30 }],
    },
  ],
  ent: [
    {
      id: "towers",
      name: "TV wall with towers",
      line: "A console, a tower each side, a bridge over",
      w: 168,
      d: 144,
      cabs: [
        t("tall1", 0, 18, 24),
        b("base2", 0, 42, 42, LOW),
        b("base2", 0, 84, 42, LOW),
        t("tall1", 0, 126, 24),
        u("wall", 0, 42, 42, BRIDGE),
        u("wall", 0, 84, 42, BRIDGE),
      ],
      openings: [door(2, 30)],
    },
    {
      id: "floating",
      name: "Floating console",
      line: "Off the floor, open shelves over its ends",
      w: 168,
      d: 144,
      cabs: [b("base2", 0, 30, 36, FLOAT), b("base2", 0, 66, 36, FLOAT), b("base2", 0, 102, 36, FLOAT), u("wopen", 0, 30, 24), u("wopen", 0, 114, 24)],
      openings: [door(2, 30)],
    },
  ],
};

// the planner's ROOM_TYPES that have layouts here
export const LAYOUT_KINDS = Object.keys(PLANNER_LAYOUTS);

// the room's walls, clockwise on screen (y down): A, B, C, D
export const roomPoints = (l) => [
  { x: 0, y: 0 },
  { x: l.w, y: 0 },
  { x: l.w, y: l.d },
  { x: 0, y: l.d },
];

// what the planner's startFrom takes
export function layoutRoom(kind, l) {
  const openW = [false, false, false, false];
  (l.open ?? []).forEach((i) => {
    openW[i] = true;
  });
  return {
    kind,
    ceiling: 96,
    points: roomPoints(l),
    openW,
    islands: (l.islands ?? []).map((s) => ({ ...s })),
    cabs: l.cabs.map((c) => ({ ...c })),
    openings: (l.openings ?? []).map((o) => ({ ...o })),
  };
}

// 192 → 16′, 102 → 8′ 6″
export function feet(inches) {
  const f = Math.floor(inches / 12);
  const i = Math.round(inches - f * 12);
  return i ? `${f}′ ${i}″` : `${f}′`;
}
