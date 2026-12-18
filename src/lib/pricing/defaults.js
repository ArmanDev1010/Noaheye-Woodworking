// The starting price list: OUR ESTIMATES (12-07), not Tigran's: typical
// costs for a custom cabinet shop in Los Angeles, so the planner's price
// moves as the customer designs until he puts his own in at /admin/prices.
// What he saves there (lib/store) replaces these; a field he never saved
// keeps its number here. Server only: import it from server files alone
// (pages, routes, lib/prices), never from a client component.
//
// v2 (12-18): the rates as lists of items, each counted by what it's "per"
// (lib/pricing/fields BASES); the same numbers as the first list's fields.
export const DEFAULT_PRICES = {
  v: 2,
  boxes: [
    { id: "plywood", name: "Plywood", hint: "The strongest box; holds screws and hinges for decades", rate: 4.6, unit: "sqft", on: true },
    { id: "melamine", name: "Melamine", hint: "Costs less; a wipe-clean white inside", rate: 2.3, unit: "sqft", on: true },
  ],
  fronts: [
    { id: "melamine", name: "Melamine", hint: "Wipe-clean, many colors", rate: 12, unit: "sqft", on: true },
    { id: "painted", name: "Painted", hint: "Smooth, in any color", rate: 26, unit: "sqft", on: true },
    { id: "oak", name: "White oak", hint: "Real wood, light grain", rate: 32, unit: "sqft", on: true },
    { id: "walnut", name: "Walnut", hint: "Real wood, rich and dark", rate: 42, unit: "sqft", on: true },
  ],
  defaults: { box: "plywood", doors: "painted" },
  hardware: [
    { id: "hinge", name: "Hinge, soft-close", rate: 7, per: "hinge" },
    { id: "slides", name: "Drawer slides, a pair", rate: 32, per: "drawer" },
    { id: "drawer-box", name: "Drawer box", rate: 35, per: "drawer" },
    { id: "pull", name: "Pull", rate: 9, per: "pull" },
    { id: "gola", name: "Handleless channel", rate: 14, per: "gola" },
    { id: "leg", name: "Adjustable leg", rate: 3.5, per: "leg" },
    { id: "edge", name: "Edge banding", rate: 0.45, per: "edge" },
    { id: "glass", name: "Glass", rate: 24, per: "glass" },
    { id: "lift", name: "Lift-up door mechanism", rate: 120, per: "lift" },
    { id: "rod", name: "Closet rod with brackets", rate: 18, per: "rod" },
  ],
  inserts: [
    { id: "trash", name: "Trash pull-out", rate: 140, per: "type:trash" },
    { id: "spice", name: "Spice pull-out", rate: 95, per: "type:spice" },
    { id: "lazy-susan", name: "Lazy susan", rate: 180, per: "type:cl" },
  ],
  // shop labor: $ an hour, and the hours for each part
  shopRate: 65,
  labor: [
    { id: "box", name: "Cabinet box", rate: 1.4, per: "box" },
    { id: "door", name: "Door", rate: 0.25, per: "door" },
    { id: "drawer", name: "Drawer", rate: 0.35, per: "drawer" },
    { id: "shelf", name: "Shelf", rate: 0.1, per: "shelf" },
    { id: "panel", name: "End panel or filler", rate: 0.4, per: "panel" },
  ],
  // corner boxes: more panel and more work
  cornerL: 1.7,
  cornerDiag: 1.5,
  cornerBlind: 1.15,
  install: [
    { id: "base", name: "Base cabinet", rate: 95, per: "base" },
    { id: "wall", name: "Wall cabinet", rate: 85, per: "wall" },
    { id: "tall", name: "Tall cabinet", rate: 150, per: "tall" },
    { id: "panel", name: "End panel or filler", rate: 35, per: "panel" },
  ],
  // the whole job
  markupPct: 60,
  rangePct: 8,
  extras: [{ id: "delivery", name: "Delivery", rate: 350, per: "job" }],
};
