// The 3D planner's price: how a design's cabinets add up with a price list
// (lib/pricing/fields.js describes the list). The planner sends each
// cabinet as parts (its kind, sizes, rows of doors, drawers and shelves)
// and the two materials picked; this gives the range and what it's made of.
// The formula only, no rates: the server calls it with the saved list
// (/api/price, the request email), the admin page with the one being edited.
//
// Each piece is counted by everything a rate can be "per" (fields.js
// BASES: hinges, doors, drawers, shelves, feet of cabinets, a cabinet
// type…); each item of the list is its rate times its count, so items
// Tigran adds price the same way his own do.

const num = (v, lo, hi) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
};
const sqft = (a, b) => (a * b) / 144;
const KINDS = ["base", "wall", "tall"];
const CORNERS = { L: "cornerL", diag: "cornerDiag", blind: "cornerBlind" };

// shelves behind a row of doors (as the planner draws them), or on an open one
function shelvesIn(kind, row, h) {
  if (row === "open") return Math.max(0, Math.round(h / 12) - 1);
  if (row !== "door" && row !== "glass") return 0;
  if (kind === "wall") return h >= 24 ? 2 : h >= 18 ? 1 : 0;
  if (kind === "tall") return Math.max(0, Math.round(h / 14) - 1);
  return h >= 20 ? 1 : 0;
}

// One piece, counted: { q (each basis), boxArea, boxPieces, frontArea,
// frontPieces } (a corner box's area and piece count are multiplied)
function countOf(it, gola, P) {
  const kind = KINDS.includes(it?.kind) ? it.kind : "base";
  const W = num(it?.W, 0.5, 120);
  const H = num(it?.H, 1, 120);
  const D = num(it?.D, 0.5, 48);
  const legs = num(it?.legs, 0, 40);
  const q = {};
  const add = (k, n) => {
    if (n) q[k] = (q[k] ?? 0) + n;
  };

  // an end panel or a filler: a piece of the doors' material
  if (it?.pan) return { q: { panel: 1 }, boxArea: 0, boxPieces: 0, frontArea: it.pan === "end" ? sqft(D, H) : sqft(W, H), frontPieces: 1 };

  const rows = Array.isArray(it?.rows) ? it.rows.slice(0, 12) : [];
  const shape = P[CORNERS[it?.shape]] || 1;
  // handleless: no pulls on base and wall fronts, a channel along the base ones
  const pulls = !(gola && kind !== "tall");
  const doors = it?.shape === "L" || it?.shape === "diag" ? 1 : num(it?.doors, 1, 2);
  let shelves = 0;
  let frontArea = 0;
  let frontPieces = 0;

  for (const r of rows) {
    const k = String(r?.k ?? "");
    const h = num(r?.h, 0, 120);
    const area = sqft(W, h);
    shelves += shelvesIn(kind, k, h);
    if (k === "door" || k === "glass") {
      add("door", doors);
      add("hinge", doors * (h <= 40 ? 2 : h <= 60 ? 3 : 4));
      add("front", doors);
      if (pulls) add("pull", doors);
      if (k === "glass") {
        add("glassDoor", doors);
        add("glass", area * 0.55);
        frontArea += area * 0.45;
      } else frontArea += area;
      frontPieces += doors;
    } else if (k === "drawer" || k === "lift" || k === "false") {
      frontArea += area;
      frontPieces += 1;
      add("front", 1);
      if (k === "drawer") add("drawer", 1);
      if (k === "lift") {
        add("lift", 1);
        add("door", 1);
      }
      if (k !== "false" && pulls) add("pull", 1);
    } else if (k === "rod") {
      add("rod", 1);
    }
    // "open" is shelves only; "oven" an opening for an appliance
  }

  const bh = Math.max(1, H - legs);
  const boxArea = (2 * sqft(D, bh) + 2 * sqft(W, D) + 0.5 * sqft(W, bh) + shelves * sqft(W, Math.max(1, D - 1))) * shape;
  add("edge", ((2 * (W + bh) + shelves * W) / 12) * shape);
  add("shelf", shelves);
  add("box", shape);
  add("cabinet", 1);
  add(kind, 1);
  add("width", W / 12);
  add(`${kind}Width`, W / 12);
  if (legs > 0 && kind !== "wall") add("leg", 4);
  if (gola && kind === "base") add("gola", (W / 12) * (Number(it?.gola) === 2 ? 2 : 1));
  if (typeof it?.type === "string") add(`type:${it.type}`, 1);
  return { q, boxArea, boxPieces: shape, frontArea, frontPieces };
}

// The materials a design goes by: the ones it picked if they're offered,
// else the list's defaults.
export function pickMaterials(input, P) {
  const find = (list, id, fallback) => {
    const on = list.filter((m) => m.on);
    return on.find((m) => m.id === id) ?? on.find((m) => m.id === fallback) ?? on[0] ?? null;
  };
  return { box: find(P.boxes, input?.box, P.defaults?.box), front: find(P.fronts, input?.doors, P.defaults?.doors) };
}

// { items, box, doors, style } (the planner's priceInput) and a price list →
// { low, high, count, box, doors, parts, cost, markup, charges, added,
// total }: the range, rounded to $100, and what it's made of (`charges`:
// the whole job's, added after the markup)
export function estimate(input, P) {
  const { box, front } = pickMaterials(input, P);
  const gola = input?.style === "gola";
  const items = Array.isArray(input?.items) ? input.items.slice(0, 200) : [];
  const parts = { boxes: 0, fronts: 0, hardware: 0, labor: 0, install: 0 };
  const none = { low: 0, high: 0, count: 0, box: box?.id ?? null, doors: front?.id ?? null, parts, cost: 0, markup: 0, charges: [], added: 0, total: 0 };
  if (!items.length || !box || !front) return none;

  const Q = { job: 1 };
  let boxArea = 0;
  let boxPieces = 0;
  let frontArea = 0;
  let frontPieces = 0;
  for (const it of items) {
    const c = countOf(it, gola, P);
    for (const k in c.q) Q[k] = (Q[k] ?? 0) + c.q[k];
    boxArea += c.boxArea;
    boxPieces += c.boxPieces;
    frontArea += c.frontArea;
    frontPieces += c.frontPieces;
  }
  const sum = (list) => (list ?? []).reduce((s, it) => s + (Q[it.per] ?? 0) * it.rate, 0);
  parts.boxes = box.unit === "each" ? boxPieces * box.rate : boxArea * box.rate;
  parts.fronts = front.unit === "each" ? frontPieces * front.rate : frontArea * front.rate;
  parts.hardware = sum(P.hardware) + sum(P.inserts);
  parts.labor = sum(P.labor) * P.shopRate;
  parts.install = sum(P.install);

  const cost = parts.boxes + parts.fronts + parts.hardware + parts.labor + parts.install;
  const markup = (cost * P.markupPct) / 100;
  const charges = (P.extras ?? []).map((it) => ({ id: it.id, name: it.name, amount: (Q[it.per] ?? 1) * it.rate }));
  const added = charges.reduce((s, c) => s + c.amount, 0);
  const total = cost + markup + added;
  const spread = P.rangePct / 100;
  return {
    low: Math.floor((total * (1 - spread)) / 100) * 100,
    high: Math.ceil((total * (1 + spread)) / 100) * 100,
    count: items.length,
    box: box.id,
    doors: front.id,
    parts,
    cost,
    markup,
    charges,
    added,
    total,
  };
}

export const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
