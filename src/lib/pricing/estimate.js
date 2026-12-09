// The 3D planner's price: how a design's cabinets add up with a price list
// (lib/pricing/fields.js describes the list). The planner sends each
// cabinet as parts (its kind, sizes, rows of doors, drawers and shelves)
// and the two materials picked; this gives the range and what it's made of.
// The formula only, no rates: the server calls it with the saved list
// (/api/price, the request email), the admin page with the one being edited.

const num = (v, lo, hi) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
};
const sqft = (a, b) => (a * b) / 144;
const KINDS = ["base", "wall", "tall"];
const INSERTS = { trash: "trash", spice: "spice", cl: "lazySusan" };
const CORNERS = { L: "cornerL", diag: "cornerDiag", blind: "cornerBlind" };
const INSTALL = { base: "installBase", wall: "installWall", tall: "installTall" };

// shelves behind a row of doors (as the planner draws them), or on an open one
function shelvesIn(kind, row, h) {
  if (row === "open") return Math.max(0, Math.round(h / 12) - 1);
  if (row !== "door" && row !== "glass") return 0;
  if (kind === "wall") return h >= 24 ? 2 : h >= 18 ? 1 : 0;
  if (kind === "tall") return Math.max(0, Math.round(h / 14) - 1);
  return h >= 20 ? 1 : 0;
}

// one cabinet's costs, added to `to` (boxes, fronts, hardware, labor, install)
function addCabinet(to, it, boxRate, face, gola, P) {
  const kind = KINDS.includes(it?.kind) ? it.kind : "base";
  const W = num(it?.W, 0.5, 120);
  const H = num(it?.H, 1, 120);
  const D = num(it?.D, 0.5, 48);
  const legs = num(it?.legs, 0, 40);

  // an end panel or a filler: a piece of the doors' material
  if (it?.pan) {
    to.fronts += (it.pan === "end" ? sqft(D, H) : sqft(W, H)) * face;
    to.labor += P.hoursPanel * P.shopRate;
    to.install += P.installPanel;
    return;
  }

  const rows = Array.isArray(it?.rows) ? it.rows.slice(0, 12) : [];
  const shape = P[CORNERS[it?.shape]] || 1;
  // handleless: no pulls on base and wall fronts, a channel along the base ones
  const noPulls = gola && kind !== "tall";
  const pull = noPulls ? 0 : P.pull;
  const doors = it?.shape === "L" || it?.shape === "diag" ? 1 : num(it?.doors, 1, 2);
  let hours = P.hoursBox * shape;
  let shelves = 0;

  for (const r of rows) {
    const k = String(r?.k ?? "");
    const h = num(r?.h, 0, 120);
    const area = sqft(W, h);
    shelves += shelvesIn(kind, k, h);
    if (k === "door" || k === "glass") {
      const hinges = h <= 40 ? 2 : h <= 60 ? 3 : 4;
      to.fronts += k === "glass" ? area * 0.45 * face + area * 0.55 * P.glass : area * face;
      to.hardware += doors * (hinges * P.hinge + pull);
      hours += doors * P.hoursDoor;
    } else if (k === "drawer") {
      to.fronts += area * face;
      to.hardware += P.drawerBox + P.slides + pull;
      hours += P.hoursDrawer;
    } else if (k === "lift") {
      to.fronts += area * face;
      to.hardware += P.lift + pull;
      hours += P.hoursDoor;
    } else if (k === "false") {
      to.fronts += area * face;
    } else if (k === "rod") {
      to.hardware += P.rod;
    }
    // "open" is shelves only; "oven" an opening for an appliance
  }

  const bh = Math.max(1, H - legs);
  const panels = 2 * sqft(D, bh) + 2 * sqft(W, D) + 0.5 * sqft(W, bh) + shelves * sqft(W, Math.max(1, D - 1));
  to.boxes += panels * shape * boxRate;
  to.boxes += ((2 * (W + bh) + shelves * W) / 12) * shape * P.edge;
  hours += shelves * P.hoursShelf;
  if (legs > 0 && kind !== "wall") to.hardware += 4 * P.leg;
  if (gola && kind === "base") to.hardware += (W / 12) * P.gola * (Number(it?.gola) === 2 ? 2 : 1);
  to.hardware += P[INSERTS[it?.type]] || 0;
  to.labor += hours * P.shopRate;
  to.install += P[INSTALL[kind]];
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
// { low, high, count, box, doors, parts, cost, markup, delivery, total }:
// the range, rounded to $100, and what it's made of
export function estimate(input, P) {
  const { box, front } = pickMaterials(input, P);
  const gola = input?.style === "gola";
  const items = Array.isArray(input?.items) ? input.items.slice(0, 200) : [];
  const parts = { boxes: 0, fronts: 0, hardware: 0, labor: 0, install: 0 };
  const none = { low: 0, high: 0, count: 0, box: box?.id ?? null, doors: front?.id ?? null, parts, cost: 0, markup: 0, delivery: 0, total: 0 };
  if (!items.length || !box || !front) return none;
  for (const it of items) addCabinet(parts, it, box.rate, front.rate, gola, P);
  const cost = parts.boxes + parts.fronts + parts.hardware + parts.labor + parts.install;
  const markup = (cost * P.markupPct) / 100;
  const total = cost + markup + P.delivery;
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
    delivery: P.delivery,
    total,
  };
}

export const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
