// A cabinet as parts, in inches (12-25, the cabinet shop). The 3D cabinet
// (Cabinets/cabinetScene) and the measured drawing (Cabinets/CabinetDrawing)
// both read this, so what's drawn and what's rendered never disagree.
//
// Axes: x across (0 at the middle, the left as you face it is negative), y up
// from the floor, z toward you (the fronts' face is at +d/2, the back at
// −d/2). The cabinet is frameless: a box of ¾″ melamine on four adjustable
// legs, the doors and drawer fronts laid over its edges with a ⅛″ reveal
// between them. The panel the customer picks is on the fronts only; the box
// (outside and in) is the interior color.

export const T = 0.75; // the boards
export const BACK = 0.25; // the back, set into the sides
export const FRONT_T = 0.75; // doors and drawer fronts
export const REVEAL = 0.125; // between two fronts
export const EDGE = 0.0625; // from a front to the cabinet's edge
export const LEG = 4; // plastic legs
export const RAIL = 3; // the strips across the top

// How the fronts are stacked, top to bottom: a drawer row is `h` tall, a door
// row takes the rest. `cols` fronts side by side.
export const LAYOUTS = {
  "base-2-door-1-drawer": { rows: [{ type: "drawer", cols: 1, h: 6.5 }, { type: "door", cols: 2 }], shelves: 1 },
};

const r = (n) => Math.round(n * 1000) / 1000;

export function cabinetParts(layoutId, { w, h, d }) {
  const L = LAYOUTS[layoutId];
  if (!L) throw new Error(`No layout for ${layoutId}`);

  const y0 = LEG; // the box's underside
  const y1 = LEG + h; // its top
  const zBack = -d / 2;
  const zFront = d / 2 - FRONT_T - 0.0625; // the box's front edge, a hair behind the fronts
  const Db = zFront - zBack;

  // fronts
  const fronts = [];
  let yTop = y1 - EDGE;
  const yBottom = y0 + EDGE;
  // what the door rows share: the whole face less the drawers and the reveals between rows
  const fixed = L.rows.filter((row) => row.type === "drawer").reduce((n, row) => n + row.h, 0);
  const doorRows = L.rows.filter((row) => row.type === "door").length || 1;
  const free = yTop - yBottom - fixed - REVEAL * (L.rows.length - 1);
  const bays = []; // the drawers' boxes and the shelves' room
  L.rows.forEach((row, n) => {
    const rh = row.type === "drawer" ? row.h : free / doorRows;
    const rowTop = yTop;
    const rowBot = yTop - rh;
    const fw = (w - EDGE * 2 - REVEAL * (row.cols - 1)) / row.cols;
    for (let c = 0; c < row.cols; c++) {
      const x0 = -w / 2 + EDGE + c * (fw + REVEAL);
      fronts.push({
        id: `${row.type}-${n}-${c}`,
        type: row.type,
        row: n,
        x: r(x0 + fw / 2),
        y: r((rowTop + rowBot) / 2),
        w: r(fw),
        h: r(rh),
        // two doors meet in the middle: the left one hangs on the left, the right one on the right
        hinge: row.type === "door" ? (row.cols === 1 ? "left" : c < row.cols / 2 ? "left" : "right") : null,
        top: r(rowTop),
        bottom: r(rowBot),
      });
    }
    bays.push({ type: row.type, top: rowTop + EDGE, bottom: rowBot - (n === L.rows.length - 1 ? EDGE : REVEAL / 2), fb: rowBot });
    yTop = rowBot - REVEAL;
  });

  // the divider under the drawer(s): a full board that carries the slides
  const drawerRows = bays.filter((b) => b.type === "drawer");
  const dividerTop = drawerRows.length ? drawerRows[drawerRows.length - 1].fb + 0.4 : null;

  // shelves in the door bay
  const doorBay = bays.find((b) => b.type === "door");
  const shelves = [];
  if (doorBay) {
    const floor = (dividerTop != null ? dividerTop - T : y1) < y0 ? y0 : y0 + T;
    const ceil = dividerTop != null ? dividerTop - T : y1 - T;
    const room = ceil - floor;
    const n = L.shelves ?? 0;
    for (let i = 1; i <= n; i++) shelves.push(r(floor + (room * i) / (n + 1)));
  }

  // legs, in from each corner
  const legX = w / 2 - 2.4;
  const legs = [];
  for (const sx of [-1, 1]) for (const z of [zBack + 3, zFront - 3]) legs.push({ x: r(sx * legX), z: r(z) });

  // hinges: two a door, a hand in from the top and the foot
  const hinges = [];
  for (const f of fronts.filter((q) => q.type === "door")) {
    const ys = f.h > 36 ? [f.top - 3.5, (f.top + f.bottom) / 2, f.bottom + 3.5] : [f.top - 3.5, f.bottom + 3.5];
    for (const y of ys) hinges.push({ front: f.id, y: r(y), side: f.hinge });
  }

  return {
    w,
    h,
    d,
    overall: { w, h: r(h + LEG), d },
    y0,
    y1,
    zBack,
    zFront,
    depth: r(Db),
    fronts,
    dividerTop: dividerTop != null ? r(dividerTop) : null,
    shelves,
    legs,
    hinges,
    drawerRows: drawerRows.map((b) => ({ top: r(b.top), bottom: r(b.bottom) })),
  };
}

export const roundTo = r;
