// "Start your project" (round 3, 12-04): the questions, and the cabinets
// their answers build (Start/BuildStage). The user: start with a form about
// the project; then, if they like, they draw the room and get a price that
// way, or they just ask for a call.

// What are we building (Noaheye's six builds, then "Something else").
// `planner` is the room kind his 3D planner opens (scripts/planner-bridge.js).
export const ROOMS = [
  { slug: "kitchen", title: "Kitchen", line: "Cabinets, islands and pantries", planner: "kitchen", noun: "kitchen" },
  { slug: "vanity", title: "Bathroom vanity", line: "Floating or standing, with storage", planner: "vanity", noun: "vanity" },
  { slug: "closet", title: "Closet", line: "Walk-ins, reach-ins and wardrobes", planner: "closet", noun: "closet" },
  { slug: "laundry", title: "Laundry room", line: "Storage over and around the machines", planner: "laundry", noun: "laundry room" },
  { slug: "media", title: "TV & media wall", line: "Consoles, towers and shelves", planner: "ent", noun: "media wall" },
  { slug: "office", title: "Home office", line: "Desks, drawers and bookshelves", planner: "office", noun: "office" },
  { slug: "other", title: "Something else", line: "A built-in or a piece of furniture", planner: "other", noun: "piece" },
];

export const STYLES = [
  { slug: "slab", title: "Flat slab", line: "Clean and modern" },
  { slug: "shaker", title: "Shaker", line: "A framed door, timeless" },
  { slug: "gola", title: "Handleless", line: "A channel instead of pulls" },
  { slug: "unsure", title: "Not sure yet", line: "We'll bring samples" },
];

// `fill` and `grain` draw the finish (Start/BuildStage); `pull` is the
// hardware that suits it.
export const FINISHES = [
  { slug: "walnut", title: "Walnut", line: "Warm, dark wood", fill: "#6f4b31", grain: "#4f321f", pull: "#1f1c1a" },
  { slug: "oak", title: "White oak", line: "Light, natural wood", fill: "#cfac80", grain: "#a98457", pull: "#1f1c1a" },
  { slug: "white", title: "Painted white", line: "Bright and simple", fill: "#f3efe8", grain: null, pull: "#a98146" },
  { slug: "color", title: "Painted color", line: "Any color you like", fill: "#566a5b", grain: null, pull: "#c9a46a" },
  { slug: "unsure", title: "Not sure yet", line: "We'll help you choose", fill: "#dcc6a2", grain: "#c3a77d", pull: "#3a332d" },
];

// before a finish is picked, the doors are bare maple
export const BARE = { fill: "#e4d3b6", grain: "#cdb48b", pull: "#3a332d" };

export const WHEN = [
  { slug: "asap", title: "As soon as possible" },
  { slug: "1-3", title: "In 1 to 3 months" },
  { slug: "3-6", title: "In 3 to 6 months" },
  { slug: "planning", title: "Just planning" },
];

// The questions (after the choice: draw it, or answer these).
// (12-16, the user: the Place step is gone, its ZIP asked with the contact
// details on the last)
export const STEPS = [
  { id: "room", label: "Project" },
  { id: "style", label: "Style" },
  { id: "finish", label: "Finish" },
  { id: "you", label: "Details" },
];

export const roomOf = (slug) => ROOMS.find((r) => r.slug === slug) ?? null;
export const titleOf = (list, slug) => list.find((o) => o.slug === slug)?.title ?? null;

// ── The drawings ────────────────────────────────────────────────────────
// Each room as boxes in inches, against a wall: x along it, y up from the
// floor, `d` deep, its front `z` from the wall (its depth, unless set).
// Listed in the order they're painted (back to front, left to right, a
// counter after what it sits on, a wall cabinet after a taller box to its
// left, whose side it hides). `front` is what its face is: doors,
// drawers, open shelves, or an appliance; `kick` a base's toe kick;
// `fill` an appliance's own color; `wall` something on the wall itself.

const base = (x, w, front, more = {}) => ({ x, y: 0, w, h: 34.5, d: 24, front, kick: true, ...more });
const upper = (x, w, front, more = {}) => ({ x, y: 54, w, h: 30, d: 12, front, ...more });
const tall = (x, w, front, more = {}) => ({ x, y: 0, w, h: 90, d: 24, front, kick: true, ...more });
const top = (x, w, y, d, more = {}) => ({ x: x - 0.75, y, w: w + 1.5, h: 1.5, d: d + 1, counter: true, ...more });

export const BUILDS = {
  kitchen: {
    width: 192,
    parts: [
      { wall: "window", x: 80, w: 32, y: 50, h: 34 },
      tall(0, 24, "tall2", { hinge: "left" }),
      { x: 24, y: 0, w: 36, h: 70, d: 27, fill: "steel", front: "fridge" },
      { x: 24, y: 72, w: 36, h: 18, d: 24, front: "doors" },
      upper(60, 18, "door", { hinge: "left" }),
      upper(114, 24, "glass"),
      { x: 138, y: 62, w: 30, h: 18, d: 20, fill: "steel", front: "hood" },
      { x: 146, y: 80, w: 14, h: 14, d: 10, fill: "steel", front: "plain" },
      upper(168, 24, "door"),
      base(60, 18, "drawers3"),
      base(78, 36, "doors"),
      base(114, 24, "dw"),
      top(60, 78, 34.5, 24.75, { sink: { x: 84, w: 24 } }),
      { x: 138, y: 0, w: 30, h: 36, d: 26, fill: "steel", front: "range" },
      base(168, 24, "drawers3"),
      top(168, 24, 34.5, 24.75),
    ],
  },
  vanity: {
    width: 84,
    parts: [
      { wall: "mirror", x: 8, w: 44, y: 44, h: 30 },
      { x: 0, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
      { x: 18, y: 12, w: 24, h: 21, d: 21, front: "drawer1" },
      { x: 42, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
      top(0, 60, 33, 21.25, { sink: { x: 18, w: 24, faucet: true } }),
      { x: 66, y: 0, w: 18, h: 84, d: 14, front: "tall2", kick: true },
    ],
  },
  closet: {
    width: 96,
    parts: [
      tall(0, 30, "tall2", { hinge: "left" }),
      { x: 30, y: 0, w: 36, h: 40, d: 24, front: "drawers4", kick: true },
      { x: 30, y: 40, w: 36, h: 50, d: 24, front: "hang" },
      tall(66, 30, "shelves6"),
    ],
  },
  laundry: {
    width: 108,
    parts: [
      tall(0, 24, "tall2", { h: 88, hinge: "left" }),
      upper(24, 27, "door", { y: 58, hinge: "left" }),
      upper(51, 27, "door", { y: 58 }),
      upper(78, 30, "doors", { y: 58 }),
      { x: 24.5, y: 0, w: 26, h: 38, d: 27, fill: "white", front: "washer" },
      { x: 51.5, y: 0, w: 26, h: 38, d: 27, fill: "white", front: "dryer" },
      base(78, 30, "doors", { h: 38.5 }),
      top(24, 84, 38.5, 27.5, { sink: { x: 82, w: 22 } }),
    ],
  },
  media: {
    width: 144,
    parts: [
      { x: 40, y: 38, w: 64, h: 36, d: 2, fill: "black", front: "tv" },
      { x: 0, y: 0, w: 24, h: 36, d: 16, front: "door", kick: true, hinge: "left" },
      { x: 0, y: 36, w: 24, h: 48, d: 16, front: "shelves3" },
      { x: 24, y: 10, w: 24, h: 18, d: 18, front: "door", hinge: "left" },
      { x: 48, y: 10, w: 24, h: 18, d: 18, front: "drawer1" },
      { x: 72, y: 10, w: 24, h: 18, d: 18, front: "drawer1" },
      { x: 96, y: 10, w: 24, h: 18, d: 18, front: "door" },
      { x: 24, y: 76, w: 96, h: 12, d: 16, front: "lift4" },
      { x: 120, y: 0, w: 24, h: 36, d: 16, front: "door", kick: true },
      { x: 120, y: 36, w: 24, h: 48, d: 16, front: "shelves3" },
    ],
  },
  office: {
    width: 96,
    parts: [
      upper(0, 18, "door", { y: 52, hinge: "left" }),
      upper(18, 30, "shelves2", { y: 52 }),
      upper(48, 18, "door", { y: 52 }),
      { x: 0, y: 0, w: 18, h: 28.5, d: 24, front: "drawers3", kick: true },
      { x: 48, y: 0, w: 18, h: 28.5, d: 24, front: "drawers2", kick: true },
      top(0, 66, 28.5, 23.5, { wood: true }),
      { x: 31, y: 30, w: 4, h: 3, d: 6, z: 12, fill: "black", front: "plain" },
      { x: 22, y: 33, w: 22, h: 13, d: 1, z: 9, fill: "black", front: "tv" },
      { x: 66, y: 0, w: 30, h: 84, d: 14, front: "books", kick: true },
    ],
  },
  other: {
    width: 72,
    parts: [
      { x: 3, y: 0, w: 2, h: 8, d: 2, z: 4, leg: true },
      { x: 67, y: 0, w: 2, h: 8, d: 2, z: 4, leg: true },
      { x: 0, y: 8, w: 24, h: 26, d: 18, front: "door", hinge: "left" },
      { x: 24, y: 8, w: 24, h: 26, d: 18, front: "drawers3" },
      { x: 48, y: 8, w: 24, h: 26, d: 18, front: "door" },
      top(0, 72, 34, 17.5, { wood: true }),
      { x: 3, y: 0, w: 2, h: 8, d: 2, z: 17, leg: true },
      { x: 67, y: 0, w: 2, h: 8, d: 2, z: 17, leg: true },
    ],
  },
};
