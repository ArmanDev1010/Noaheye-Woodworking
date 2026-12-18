// The price list's fields: what each part is called on the admin page, its
// unit, and the numbers it may take. Used by the admin page and to check
// what's saved. No prices here: the starting ones are in defaults.js (the
// server's), the saved ones in the store (lib/store), so nothing a customer
// can download holds a rate.
//
// Since 12-18 (Tigran, through the user: add and delete in "Hardware" and
// the others as he can the materials, and price by the piece rather than
// the square foot) the list is v2: the materials each priced by the square
// foot or by the piece, and every group of rates a list of items he can
// rename, add to and remove, each a price "for each" of something the
// planner can count (a hinge, a door, a drawer, a foot of cabinets, a trash
// pull-out cabinet, the job…). What can't be a list stays fixed: the shop's
// rate an hour, the corner boxes' multipliers, the markup and the range.

// how each kind of number is shown and how far it may go
export const KINDS = {
  money: { min: 0, max: 100000, prefix: "$" },
  hours: { min: 0, max: 100, suffix: "hours" },
  times: { min: 1, max: 5, prefix: "×" },
  pct: { min: 0, max: 500, suffix: "%" },
  range: { min: 0, max: 50, prefix: "±", suffix: "%" },
};

// the two material lists (the planner's "Materials": boxes, and doors and
// drawer fronts), each one priced by the square foot or by the piece
export const LISTS = [
  {
    key: "boxes",
    choice: "box",
    title: "Cabinet boxes",
    note: "By the square foot: every panel of the box (sides, top, bottom, back and shelves), cutting waste included. By the piece: each box, a corner one counting as more (Corner cabinets).",
    example: "Baltic birch",
    piece: "box",
  },
  {
    key: "fronts",
    choice: "doors",
    title: "Doors and drawer fronts",
    note: "Finished. By the square foot, or each door, drawer front, end panel and filler as a piece.",
    example: "High gloss",
    piece: "front",
  },
];
export const UNITS = { sqft: "By the sq ft", each: "By the piece" };
export const MATERIAL = { most: 8, name: 24, hint: 90, rate: { min: 0, max: 10000 } };

// What an item's price is counted by: each one the planner's design has.
// `one` names it after the price ("$7 / hinge"); `label` in the list to
// pick from; `help` says how it's counted. Grouped for that list.
export const BASES = [
  { id: "hinge", one: "hinge", label: "Hinge", help: "2 to 4 on each door, by its height", group: "Parts" },
  { id: "door", one: "door", label: "Door", help: "Every door, glass and lift-up ones too", group: "Parts" },
  { id: "drawer", one: "drawer", label: "Drawer", group: "Parts" },
  { id: "front", one: "front", label: "Door or drawer front", group: "Parts" },
  { id: "pull", one: "pull", label: "Pull", help: "One on each door and drawer; none on handleless cabinets", group: "Parts" },
  { id: "shelf", one: "shelf", label: "Shelf", help: "Behind the doors and in open cabinets", group: "Parts" },
  { id: "leg", one: "leg", label: "Leg", help: "Four under each base and tall cabinet", group: "Parts" },
  { id: "rod", one: "rod", label: "Closet rod", group: "Parts" },
  { id: "lift", one: "lift door", label: "Lift-up door", group: "Parts" },
  { id: "glassDoor", one: "glass door", label: "Glass door", group: "Parts" },
  { id: "panel", one: "panel", label: "End panel or filler", group: "Parts" },
  { id: "box", one: "box", label: "Cabinet box", help: "A corner box counts as more (Corner cabinets)", group: "Cabinets" },
  { id: "cabinet", one: "cabinet", label: "Cabinet", group: "Cabinets" },
  { id: "base", one: "base cabinet", label: "Base cabinet", group: "Cabinets" },
  { id: "wall", one: "wall cabinet", label: "Wall cabinet", group: "Cabinets" },
  { id: "tall", one: "tall cabinet", label: "Tall cabinet", group: "Cabinets" },
  { id: "width", one: "ft", label: "Foot of cabinets", help: "All of them, by their width: a price by the linear foot", group: "By the foot" },
  { id: "baseWidth", one: "ft", label: "Foot of base cabinets", group: "By the foot" },
  { id: "wallWidth", one: "ft", label: "Foot of wall cabinets", group: "By the foot" },
  { id: "tallWidth", one: "ft", label: "Foot of tall cabinets", group: "By the foot" },
  { id: "edge", one: "ft", label: "Foot of edge banding", help: "Along the boxes' front edges and shelves", group: "By the foot" },
  { id: "gola", one: "ft", label: "Foot of handleless channel", help: "Along the top of handleless base cabinets", group: "By the foot" },
  { id: "glass", one: "sq ft", label: "Square foot of glass", help: "In glass doors", group: "By the foot" },
  // a cabinet type of the planner's (its TYPES): what goes in it
  { id: "type:trash", one: "cabinet", label: "Trash pull-out cabinet", group: "A cabinet type" },
  { id: "type:spice", one: "cabinet", label: "Spice pull-out cabinet", group: "A cabinet type" },
  { id: "type:cl", one: "cabinet", label: "Lazy susan corner", group: "A cabinet type" },
  { id: "type:cblind", one: "cabinet", label: "Blind corner base", group: "A cabinet type" },
  { id: "type:bmicro", one: "cabinet", label: "Microwave drawer base", group: "A cabinet type" },
  { id: "type:sink", one: "cabinet", label: "Sink cabinet", group: "A cabinet type" },
  { id: "type:oven2", one: "cabinet", label: "Double oven cabinet", group: "A cabinet type" },
  { id: "type:oven1", one: "cabinet", label: "Single oven cabinet", group: "A cabinet type" },
  { id: "type:wlift", one: "cabinet", label: "Lift-up wall cabinet", group: "A cabinet type" },
  { id: "type:wglass", one: "cabinet", label: "Glass door wall cabinet", group: "A cabinet type" },
  { id: "type:vsink", one: "cabinet", label: "Sink vanity", group: "A cabinet type" },
  { id: "type:vlinen", one: "cabinet", label: "Linen tower", group: "A cabinet type" },
  { id: "type:cdrw", one: "cabinet", label: "Closet drawer tower", group: "A cabinet type" },
  { id: "type:cpull", one: "cabinet", label: "Closet pull-outs", group: "A cabinet type" },
  { id: "job", one: "job", label: "The job, once", group: "Once" },
];
export const BASE = Object.fromEntries(BASES.map((b) => [b.id, b]));

// The groups of rates. A `list` group is items { id, name, rate, per }
// (`kind` the rate's: money, or hours for the shop); `fixed` are fields
// that stay. The whole job's list is added once, after the markup.
export const RATE_GROUPS = [
  {
    id: "hardware",
    title: "Hardware",
    note: "What the cabinets need, each priced for each part it goes with. Rename, change what it's counted by, remove, or add your own.",
    list: "hardware",
    kind: "money",
    add: "Add hardware",
    example: "Shelf pins",
    per: "hinge",
  },
  {
    id: "inserts",
    title: "Pull-outs and inserts",
    note: "Added to the cabinets that have them: pick the cabinet type it goes in.",
    list: "inserts",
    kind: "money",
    add: "Add a pull-out",
    example: "Blind corner pull-out",
    per: "type:cblind",
  },
  {
    id: "shop",
    title: "Shop labor",
    note: "Cutting, edge banding and assembly: hours for each part, times your shop rate.",
    fixed: [{ key: "shopRate", label: "Shop rate", kind: "money", unit: "/ hour" }],
    list: "labor",
    kind: "hours",
    add: "Add work",
    example: "Finishing",
    per: "front",
  },
  {
    id: "corners",
    title: "Corner cabinets",
    note: "A corner box takes more panel and more work: its box and its hours are multiplied by this.",
    fixed: [
      { key: "cornerL", label: "90° corner", help: "Lazy susan base, 90° wall cabinet", kind: "times" },
      { key: "cornerDiag", label: "45° corner", kind: "times" },
      { key: "cornerBlind", label: "Blind corner", kind: "times" },
    ],
  },
  {
    id: "install",
    title: "Installation",
    note: "On site, for each piece.",
    list: "install",
    kind: "money",
    add: "Add an installation charge",
    example: "Crown molding",
    per: "width",
  },
  {
    id: "job",
    title: "The whole job",
    note: "The markup goes over all the costs above; the charges under it are added once, after it.",
    fixed: [
      { key: "markupPct", label: "Markup", help: "Overhead and profit, over all the costs above", kind: "pct" },
      { key: "rangePct", label: "Range shown", help: "The customer sees a price this much below and above", kind: "range" },
    ],
    list: "extras",
    kind: "money",
    add: "Add a charge",
    example: "Design fee",
    per: "job",
    once: true,
  },
];
export const RATE_FIELDS = RATE_GROUPS.flatMap((g) => g.fixed ?? []);
export const ITEM_LISTS = RATE_GROUPS.filter((g) => g.list);
export const ITEM = { most: 20, name: 40 };

// "4.6", " $4.60 ", "60%" → a number; anything else → NaN
export function toNumber(v) {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return NaN;
  const s = v.trim().replace(/[$,%×±\s]/g, "");
  return s === "" ? NaN : Number(s);
}

const say = (n) => String(n);
export function numberError(kind, v) {
  const { min, max } = kind === "material" ? MATERIAL.rate : KINDS[kind];
  const n = toNumber(v);
  if (!Number.isFinite(n)) return "Type a number";
  if (n < min || n > max) return `From ${say(min)} to ${say(max)}`;
  return null;
}

const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
const round = (n) => Math.round(n * 10000) / 10000;
const clean = (s) => String(s ?? "").trim().replace(/\s+/g, " ");

// The first list (v1, 12-09 to 12-18) had each rate as a field of its own;
// its numbers go into the items they became.
const V1 = {
  hardware: { hinge: "hinge", slides: "slides", drawerBox: "drawer-box", pull: "pull", gola: "gola", leg: "leg", edge: "edge", glass: "glass", lift: "lift", rod: "rod" },
  inserts: { trash: "trash", spice: "spice", lazySusan: "lazy-susan" },
  labor: { hoursBox: "box", hoursDoor: "door", hoursDrawer: "drawer", hoursShelf: "shelf", hoursPanel: "panel" },
  install: { installBase: "base", installWall: "wall", installTall: "tall", installPanel: "panel" },
  extras: { delivery: "delivery" },
};
function fromV1(src, base) {
  const out = { ...src };
  for (const [list, map] of Object.entries(V1)) {
    if (Array.isArray(src[list])) continue;
    out[list] = (base[list] ?? []).map((it) => {
      const key = Object.keys(map).find((k) => map[k] === it.id);
      return key && src[key] !== undefined ? { ...it, rate: src[key] } : { ...it };
    });
  }
  return out;
}

// A price list as it may be saved: every field there and in bounds. Fields
// missing or broken take the `base` list's value (so a field added later
// starts at its default), and each problem is named in `errors` by its path
// ("shopRate", "fronts.2.name", "hardware.3.rate", "boxes"), for the admin
// page to show. A new material or item (no id yet, or "new-…") gets one
// from its name; ids stay as they are once given, so a design that picked
// a material keeps it when renamed.
export function checkPrices(raw, base) {
  let src = raw && typeof raw === "object" ? raw : {};
  if (src.v !== 2) src = fromV1(src, base);
  const errors = {};
  const out = { v: 2 };

  for (const f of RATE_FIELDS) {
    const has = src[f.key] !== undefined && src[f.key] !== null;
    const problem = has ? numberError(f.kind, src[f.key]) : "missing";
    if (!problem) out[f.key] = round(toNumber(src[f.key]));
    else {
      out[f.key] = base[f.key];
      if (has) errors[f.key] = problem;
    }
  }

  const picked = src.defaults && typeof src.defaults === "object" ? src.defaults : {};
  out.defaults = {};
  for (const L of LISTS) {
    const list = Array.isArray(src[L.key]) ? src[L.key] : base[L.key];
    const ids = new Set();
    const names = new Set();
    const renamed = {};
    out[L.key] = [];
    if (list.length > MATERIAL.most) errors[L.key] = `${MATERIAL.most} at most`;
    list.slice(0, MATERIAL.most).forEach((m, i) => {
      const at = `${L.key}.${i}`;
      const name = clean(m?.name);
      const hint = clean(m?.hint);
      if (!name) errors[`${at}.name`] = "Give it a name";
      else if (name.length > MATERIAL.name) errors[`${at}.name`] = `${MATERIAL.name} letters at most`;
      else if (names.has(name.toLowerCase())) errors[`${at}.name`] = "Another one has this name";
      names.add(name.toLowerCase());
      if (hint.length > MATERIAL.hint) errors[`${at}.hint`] = `${MATERIAL.hint} letters at most`;
      const rateProblem = numberError("material", m?.rate);
      if (rateProblem) errors[`${at}.rate`] = rateProblem;

      const given = typeof m?.id === "string" && /^[a-z0-9-]{1,40}$/.test(m.id) && !m.id.startsWith("new-") ? m.id : "";
      let id = given || slug(name) || "material";
      for (let n = 2; ids.has(id); n++) id = `${(given || slug(name) || "material").slice(0, 36)}-${n}`;
      ids.add(id);
      if (typeof m?.id === "string") renamed[m.id] = id;
      out[L.key].push({
        id,
        name: name.slice(0, MATERIAL.name),
        hint: hint.slice(0, MATERIAL.hint),
        rate: rateProblem ? 0 : round(toNumber(m.rate)),
        unit: m?.unit === "each" ? "each" : "sqft",
        on: m?.on !== false,
      });
    });
    const offered = out[L.key].filter((m) => m.on);
    if (!offered.length) errors[L.key] = "Offer at least one";
    // the one the planner starts on: offered, or the first that is
    const want = renamed[picked[L.choice]] ?? picked[L.choice] ?? base.defaults?.[L.choice];
    out.defaults[L.choice] = (offered.find((m) => m.id === want) ?? offered[0] ?? out[L.key][0])?.id ?? "";
  }

  for (const g of ITEM_LISTS) {
    const list = Array.isArray(src[g.list]) ? src[g.list] : (base[g.list] ?? []);
    const ids = new Set();
    out[g.list] = [];
    if (list.length > ITEM.most) errors[g.list] = `${ITEM.most} at most`;
    list.slice(0, ITEM.most).forEach((it, i) => {
      const at = `${g.list}.${i}`;
      const name = clean(it?.name);
      if (!name) errors[`${at}.name`] = "Give it a name";
      else if (name.length > ITEM.name) errors[`${at}.name`] = `${ITEM.name} letters at most`;
      const rateProblem = numberError(g.kind, it?.rate);
      if (rateProblem) errors[`${at}.rate`] = rateProblem;
      const per = g.once ? "job" : BASE[it?.per] ? it.per : g.per;
      if (!g.once && !BASE[it?.per]) errors[`${at}.per`] = "Pick what it's counted by";

      const given = typeof it?.id === "string" && /^[a-z0-9-]{1,40}$/.test(it.id) && !it.id.startsWith("new-") ? it.id : "";
      let id = given || slug(name) || "item";
      for (let n = 2; ids.has(id); n++) id = `${(given || slug(name) || "item").slice(0, 36)}-${n}`;
      ids.add(id);
      out[g.list].push({ id, name: name.slice(0, ITEM.name), rate: rateProblem ? 0 : round(toNumber(it.rate)), per });
    });
  }
  return { prices: out, errors };
}

// What a customer may see of a price list: the materials offered, their
// names and lines, and which ones the planner starts on. No rates.
export function publicChoices(prices) {
  const list = (key) => prices[key].filter((m) => m.on).map((m) => ({ value: m.id, label: m.name, hint: m.hint }));
  return { box: list("boxes"), doors: list("fronts"), defaults: { ...prices.defaults } };
}

// "plywood boxes, walnut doors", for the email
export function materialWords(prices, box, doors) {
  const name = (key, id) => prices[key].find((m) => m.id === id)?.name ?? id;
  return `${name("boxes", box).toLowerCase()} boxes, ${name("fronts", doors).toLowerCase()} doors`;
}
