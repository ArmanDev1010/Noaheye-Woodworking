// The starting price list: OUR ESTIMATES (12-07), not Tigran's: typical
// costs for a custom cabinet shop in Los Angeles, so the planner's price
// moves as the customer designs until he puts his own in at /admin/prices.
// What he saves there (lib/store) replaces these; a field he never saved
// keeps its number here. Server only: import it from server files alone
// (pages, routes, lib/prices), never from a client component.
export const DEFAULT_PRICES = {
  v: 1,
  boxes: [
    { id: "plywood", name: "Plywood", hint: "The strongest box; holds screws and hinges for decades", rate: 4.6, on: true },
    { id: "melamine", name: "Melamine", hint: "Costs less; a wipe-clean white inside", rate: 2.3, on: true },
  ],
  fronts: [
    { id: "melamine", name: "Melamine", hint: "Wipe-clean, many colors", rate: 12, on: true },
    { id: "painted", name: "Painted", hint: "Smooth, in any color", rate: 26, on: true },
    { id: "oak", name: "White oak", hint: "Real wood, light grain", rate: 32, on: true },
    { id: "walnut", name: "Walnut", hint: "Real wood, rich and dark", rate: 42, on: true },
  ],
  defaults: { box: "plywood", doors: "painted" },
  // hardware, each (slides a pair; the channel and edge banding a foot; glass a sq ft)
  hinge: 7,
  slides: 32,
  drawerBox: 35,
  pull: 9,
  gola: 14,
  leg: 3.5,
  edge: 0.45,
  glass: 24,
  lift: 120,
  rod: 18,
  // pull-outs
  trash: 140,
  spice: 95,
  lazySusan: 180,
  // shop labor: $ an hour, and the hours for each part
  shopRate: 65,
  hoursBox: 1.4,
  hoursDoor: 0.25,
  hoursDrawer: 0.35,
  hoursShelf: 0.1,
  hoursPanel: 0.4,
  // corner boxes: more panel and more work
  cornerL: 1.7,
  cornerDiag: 1.5,
  cornerBlind: 1.15,
  // installation, each piece
  installBase: 95,
  installWall: 85,
  installTall: 150,
  installPanel: 35,
  // the whole job
  markupPct: 60,
  delivery: 350,
  rangePct: 8,
};
