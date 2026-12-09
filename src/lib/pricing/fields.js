// The price list's fields: what each one is called on the admin page, its
// unit, and the numbers it may take. Used by the admin page and to check
// what's saved. No prices here: the starting ones are in defaults.js (the
// server's), the saved ones in the store (lib/store), so nothing a customer
// can download holds a rate.

// how each kind of number is shown and how far it may go
export const KINDS = {
  money: { min: 0, max: 100000, prefix: "$" },
  hours: { min: 0, max: 100, suffix: "hours" },
  times: { min: 1, max: 5, prefix: "×" },
  pct: { min: 0, max: 500, suffix: "%" },
  range: { min: 0, max: 50, prefix: "±", suffix: "%" },
};

// the two material lists (the planner's "Materials": boxes, and doors and
// drawer fronts), priced by the square foot
export const LISTS = [
  {
    key: "boxes",
    choice: "box",
    title: "Cabinet boxes",
    note: "Every panel of the box: sides, top, bottom, back and shelves, cutting waste included.",
    example: "Baltic birch",
  },
  {
    key: "fronts",
    choice: "doors",
    title: "Doors and drawer fronts",
    note: "Finished, by the square foot. End panels and fillers are made of it too.",
    example: "High gloss",
  },
];
export const MATERIAL = { most: 8, name: 24, hint: 90, rate: { min: 0, max: 1000 } };

export const RATE_GROUPS = [
  {
    id: "hardware",
    title: "Hardware",
    note: "Each piece the cabinets need. Handleless cabinets get no pulls.",
    fields: [
      { key: "hinge", label: "Hinge", help: "Soft-close. 2 to 4 on a door, by its height", kind: "money", unit: "each" },
      { key: "slides", label: "Drawer slides", help: "Full-extension, soft-close", kind: "money", unit: "a pair" },
      { key: "drawerBox", label: "Drawer box", kind: "money", unit: "each" },
      { key: "pull", label: "Pull", help: "One on each door and drawer", kind: "money", unit: "each" },
      { key: "gola", label: "Handleless channel", help: "Gola, along the top of handleless base cabinets", kind: "money", unit: "/ ft" },
      { key: "leg", label: "Adjustable leg", help: "Four under each base and tall cabinet", kind: "money", unit: "each" },
      { key: "edge", label: "Edge banding", help: "On the box's front edges", kind: "money", unit: "/ ft" },
      { key: "glass", label: "Glass", help: "In glass doors", kind: "money", unit: "/ sq ft" },
      { key: "lift", label: "Lift-up door mechanism", kind: "money", unit: "each" },
      { key: "rod", label: "Closet rod", help: "With its brackets", kind: "money", unit: "each" },
    ],
  },
  {
    id: "inserts",
    title: "Pull-outs",
    note: "Added to the cabinets that have them.",
    fields: [
      { key: "trash", label: "Trash pull-out", kind: "money", unit: "each" },
      { key: "spice", label: "Spice pull-out", kind: "money", unit: "each" },
      { key: "lazySusan", label: "Lazy susan", help: "In the corner base cabinet", kind: "money", unit: "each" },
    ],
  },
  {
    id: "shop",
    title: "Shop labor",
    note: "Cutting, edge banding and assembly: the hours for each part, times your shop rate.",
    fields: [
      { key: "shopRate", label: "Shop rate", kind: "money", unit: "/ hour" },
      { key: "hoursBox", label: "Each cabinet box", kind: "hours" },
      { key: "hoursDoor", label: "Each door", kind: "hours" },
      { key: "hoursDrawer", label: "Each drawer", kind: "hours" },
      { key: "hoursShelf", label: "Each shelf", kind: "hours" },
      { key: "hoursPanel", label: "Each end panel or filler", kind: "hours" },
    ],
  },
  {
    id: "corners",
    title: "Corner cabinets",
    note: "A corner box takes more panel and more work: its box and its hours are multiplied by this.",
    fields: [
      { key: "cornerL", label: "90° corner", help: "Lazy susan base, 90° wall cabinet", kind: "times" },
      { key: "cornerDiag", label: "45° corner", kind: "times" },
      { key: "cornerBlind", label: "Blind corner", kind: "times" },
    ],
  },
  {
    id: "install",
    title: "Installation",
    note: "On site, for each piece.",
    fields: [
      { key: "installBase", label: "Base cabinet", kind: "money", unit: "each" },
      { key: "installWall", label: "Wall cabinet", kind: "money", unit: "each" },
      { key: "installTall", label: "Tall cabinet", kind: "money", unit: "each" },
      { key: "installPanel", label: "End panel or filler", kind: "money", unit: "each" },
    ],
  },
  {
    id: "job",
    title: "The whole job",
    note: "Added once, over everything above.",
    fields: [
      { key: "markupPct", label: "Markup", help: "Overhead and profit, over all the costs above", kind: "pct" },
      { key: "delivery", label: "Delivery", kind: "money", unit: "/ job" },
      { key: "rangePct", label: "Range shown", help: "The customer sees a price this much below and above", kind: "range" },
    ],
  },
];
export const RATE_FIELDS = RATE_GROUPS.flatMap((g) => g.fields);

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

// A price list as it may be saved: every field there and in bounds. Fields
// missing or broken take the `base` list's value (so a field added later
// starts at its default), and each problem is named in `errors` by its path
// ("hinge", "fronts.2.name", "boxes"), for the admin page to show. A new
// material (no id yet, or "new-…") gets one from its name; ids stay as
// they are once given, so a design that picked one keeps it when renamed.
export function checkPrices(raw, base) {
  const src = raw && typeof raw === "object" ? raw : {};
  const errors = {};
  const out = { v: 1 };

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
      const name = String(m?.name ?? "").trim().replace(/\s+/g, " ");
      const hint = String(m?.hint ?? "").trim().replace(/\s+/g, " ");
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
        on: m?.on !== false,
      });
    });
    const offered = out[L.key].filter((m) => m.on);
    if (!offered.length) errors[L.key] = "Offer at least one";
    // the one the planner starts on: offered, or the first that is
    const want = renamed[picked[L.choice]] ?? picked[L.choice] ?? base.defaults?.[L.choice];
    out.defaults[L.choice] = (offered.find((m) => m.id === want) ?? offered[0] ?? out[L.key][0])?.id ?? "";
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
