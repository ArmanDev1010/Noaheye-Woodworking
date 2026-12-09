// A sample kitchen for the admin's prices page, to see what a change does
// to a whole job: an L-shaped kitchen drawn in the 3D planner (12-09) and
// taken as the planner sends it to be priced (its bridge's priceInput).
// The fridge, dishwasher, range and hood are in the room but not priced.
const BASE = { kind: "base", H: 34.5, D: 24.875, legs: 4, shape: null, pan: null, gola: 0 };
const WALL = { kind: "wall", H: 36, D: 12.875, legs: 0, shape: null, pan: null, gola: 0 };
const drawers3 = [{ k: "drawer", h: 6 }, { k: "drawer", h: 12.13 }, { k: "drawer", h: 12.13 }];
const drawers4 = [{ k: "drawer", h: 6 }, { k: "drawer", h: 8.04 }, { k: "drawer", h: 8.04 }, { k: "drawer", h: 8.04 }];

export const SAMPLE_KITCHEN = {
  title: "An L-shaped kitchen",
  line: "12 pieces: a pantry, a sink base, two drawer bases, a door base, a trash pull-out, five wall cabinets and an end panel",
  items: [
    { type: "tall", kind: "tall", W: 24, H: 90, D: 24.875, legs: 4, shape: null, pan: null, gola: 0, doors: 2, rows: [{ k: "door", h: 33.88 }, { k: "door", h: 52 }] },
    { ...BASE, type: "base3", W: 24, doors: 2, rows: drawers3 },
    { ...BASE, type: "sink", W: 36, doors: 2, rows: [{ k: "door", h: 30.5 }] },
    { ...BASE, type: "door", W: 24, doors: 2, rows: [{ k: "door", h: 30.5 }] },
    { ...BASE, type: "base4", W: 24, doors: 2, rows: drawers4 },
    { ...BASE, type: "trash", W: 18, doors: 1, rows: [{ k: "drawer", h: 30.5 }] },
    { ...BASE, type: "bpanel", W: 0.75, legs: 0, pan: "end", doors: 1, rows: [{ k: "panel", h: 34.5 }] },
    { ...WALL, type: "wall", W: 30, doors: 2, rows: [{ k: "door", h: 36 }] },
    { ...WALL, type: "wall", W: 30, doors: 2, rows: [{ k: "door", h: 36 }] },
    { ...WALL, type: "wall", W: 30, doors: 2, rows: [{ k: "door", h: 36 }] },
    { ...WALL, type: "wall", W: 24, doors: 2, rows: [{ k: "door", h: 36 }] },
    { ...WALL, type: "wall1", W: 15, doors: 1, rows: [{ k: "door", h: 36 }] },
  ],
};
