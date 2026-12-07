// The 3D planner's price, worked out here on the server, so the rates never
// reach the browser (Tigran's email, point 17: his costs kept private, the
// customer sees only the final price). The planner sends each cabinet as
// parts (its kind, its sizes, its rows of doors, drawers and shelves) and the
// two materials picked; /api/price sends back a range and nothing else.
//
// THESE RATES ARE OUR ESTIMATES (12-07), NOT TIGRAN'S: typical costs for a
// custom cabinet shop in Los Angeles, for a price that moves as the customer
// designs until his own list comes (point 18: "once I know exactly what you
// need from me and in what format"). Put his numbers in RATES; nothing else
// has to change. Only this file and the API routes import it.

export const BOXES = ["plywood", "melamine"];
export const FRONTS = ["melamine", "painted", "oak", "walnut"];
export const MATERIAL_NAMES = {
  plywood: "plywood boxes",
  melamine: "melamine boxes",
  front: { melamine: "melamine doors", painted: "painted doors", oak: "white oak doors", walnut: "walnut doors" },
};

const RATES = {
  // box panels (sides, top, bottom, half the back for its thinner sheet,
  // shelves), $ a square foot, cutting waste included
  box: { plywood: 4.6, melamine: 2.3 },
  edge: 0.45, // edge banding on the box's front edges, $ a foot
  // doors, drawer fronts, end panels and fillers, finished, $ a square foot
  front: { melamine: 12, painted: 26, oak: 32, walnut: 42 },
  glass: 24, // the glass in a glass door, $ a square foot
  drawerBox: 35, // a drawer box, each
  slides: 32, // full-extension soft-close slides, a pair
  hinge: 7, // soft-close hinge
  pull: 9, // a pull
  gola: 14, // the handleless channel under a counter, $ a foot
  leg: 3.5, // adjustable leg
  rod: 18, // closet rod and its brackets
  lift: 120, // lift-up door mechanism
  insert: { trash: 140, spice: 95, cl: 180 }, // pull-out bins, spice rack, lazy susan
  shop: 65, // shop labor, $ an hour
  hours: { box: 1.4, door: 0.25, drawer: 0.35, shelf: 0.1, panel: 0.4 }, // cut, band, assemble
  install: { base: 95, wall: 85, tall: 150, panel: 35 }, // on site, each piece
  shape: { L: 1.7, diag: 1.5, blind: 1.15 }, // corner boxes: more panel and more work
  delivery: 350, // once a job
  markup: 1.6, // overhead and profit over cost
  spread: 0.08, // the range shown: this much either side
};

const num = (v, lo, hi) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
};
const sqft = (a, b) => (a * b) / 144;

// shelves behind a row of doors (as the planner draws them), or on an open one
function shelvesIn(kind, row, h) {
  if (row === "open") return Math.max(0, Math.round(h / 12) - 1);
  if (row !== "door" && row !== "glass") return 0;
  if (kind === "wall") return h >= 24 ? 2 : h >= 18 ? 1 : 0;
  if (kind === "tall") return Math.max(0, Math.round(h / 14) - 1);
  return h >= 20 ? 1 : 0;
}

function cabinetCost(it, box, front, gola) {
  const kind = ["base", "wall", "tall"].includes(it?.kind) ? it.kind : "base";
  const W = num(it?.W, 0.5, 120);
  const H = num(it?.H, 1, 120);
  const D = num(it?.D, 0.5, 48);
  const legs = num(it?.legs, 0, 40);
  const face = RATES.front[front];

  // an end panel or a filler: a piece of the doors' material
  if (it?.pan) {
    const area = it.pan === "end" ? sqft(D, H) : sqft(W, H);
    return area * face + RATES.hours.panel * RATES.shop + RATES.install.panel;
  }

  const rows = Array.isArray(it?.rows) ? it.rows.slice(0, 12) : [];
  const shape = RATES.shape[it?.shape] || 1;
  // handleless: no pulls on base and wall fronts, a channel along the base ones
  const noPulls = gola && kind !== "tall";
  const doors = it?.shape === "L" || it?.shape === "diag" ? 1 : num(it?.doors, 1, 2);
  let cost = 0;
  let hours = RATES.hours.box * shape;
  let shelves = 0;

  for (const r of rows) {
    const k = String(r?.k ?? "");
    const h = num(r?.h, 0, 120);
    const area = sqft(W, h);
    shelves += shelvesIn(kind, k, h);
    if (k === "door" || k === "glass") {
      const hinges = h <= 40 ? 2 : h <= 60 ? 3 : 4;
      cost += k === "glass" ? area * 0.45 * face + area * 0.55 * RATES.glass : area * face;
      cost += doors * (hinges * RATES.hinge + (noPulls ? 0 : RATES.pull));
      hours += doors * RATES.hours.door;
    } else if (k === "drawer") {
      cost += area * face + RATES.drawerBox + RATES.slides + (noPulls ? 0 : RATES.pull);
      hours += RATES.hours.drawer;
    } else if (k === "lift") {
      cost += area * face + RATES.lift + (noPulls ? 0 : RATES.pull);
      hours += RATES.hours.door;
    } else if (k === "false") {
      cost += area * face;
    } else if (k === "rod") {
      cost += RATES.rod;
    }
    // "open" is shelves only; "oven" an opening for an appliance
  }

  const bh = Math.max(1, H - legs);
  const panels = 2 * sqft(D, bh) + 2 * sqft(W, D) + 0.5 * sqft(W, bh) + shelves * sqft(W, Math.max(1, D - 1));
  cost += panels * shape * RATES.box[box];
  cost += (((2 * (W + bh) + shelves * W) / 12) * shape) * RATES.edge;
  hours += shelves * RATES.hours.shelf;
  if (legs > 0 && kind !== "wall") cost += 4 * RATES.leg;
  if (gola && kind === "base") cost += (W / 12) * RATES.gola * (Number(it?.gola) === 2 ? 2 : 1);
  cost += RATES.insert[it?.type] || 0;
  return cost + hours * RATES.shop + RATES.install[kind];
}

// { items, box, doors, style } (the planner's priceInput) → { low, high,
// count }: the range, rounded to $100, for what's in the design
export function estimate(input) {
  const box = BOXES.includes(input?.box) ? input.box : "plywood";
  const doors = FRONTS.includes(input?.doors) ? input.doors : "painted";
  const gola = input?.style === "gola";
  const items = Array.isArray(input?.items) ? input.items.slice(0, 200) : [];
  if (!items.length) return { low: 0, high: 0, count: 0, box, doors };
  let cost = 0;
  for (const it of items) cost += cabinetCost(it, box, doors, gola);
  const total = cost * RATES.markup + RATES.delivery;
  return {
    low: Math.floor((total * (1 - RATES.spread)) / 100) * 100,
    high: Math.ceil((total * (1 + RATES.spread)) / 100) * 100,
    count: items.length,
    box,
    doors,
  };
}

export const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
