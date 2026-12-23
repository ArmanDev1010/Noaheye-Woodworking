// The shop's catalog as Tigran keeps it at /admin/shop (12-22, the user:
// "make it so he can add himself any furniture he wants with the sizes he
// wishes and the colors even… a color wheel but also… upload the
// material… do everything by hand on the admin panel"). Each piece is his
// to write: its name, kind, words, photos, sizes (each with its price),
// colors (a color, or a photo of the material) and up to three more
// choices (doors, a top, legs…), each color or choice adding to the price
// in dollars or in percent. Photos may say which color and choices they
// show, so a pick brings its own photos to the front. The prices are what
// customers see, so this file is safe in the browser: the piece's page
// works the price out as they pick and the server again when they order.
// The starting catalog is lib/shop/defaults (server only).

export { SHOP_PATH, itemPath } from "./path";

export const LIMITS = {
  items: 40,
  categories: 12,
  category: 28,
  name: 40,
  plural: 44,
  slug: 60,
  line: 150,
  about: 1200,
  details: 8,
  detail: 100,
  note: 200,
  photos: 30,
  alt: 200,
  sizes: 8,
  sizeName: 24,
  colors: 12,
  colorName: 28,
  colorNote: 140,
  options: 3,
  optionName: 24,
  choices: 6,
  choiceName: 28,
  projects: 6,
  inches: 240,
  price: 50000,
  pct: 200,
  usd: 20000,
};
export const QTY_MAX = 6;

// how a piece is drawn under its photos, at the size picked (Shop/PieceDrawing)
export const DRAWINGS = [
  { id: "nightstand", label: "Nightstand: two drawers with knobs, on legs" },
  { id: "dresser", label: "Dresser: rows of drawers with knobs, on legs" },
  { id: "desk", label: "Desk: a middle drawer between drawer pedestals" },
  { id: "bookcase", label: "Bookcase: open shelves over two doors" },
  { id: "vanity", label: "Floating vanity: drawers, hung on the wall" },
  { id: "console", label: "Media console: doors in pairs on a plinth" },
  { id: "sideboard", label: "Sideboard: doors set in a frame, a ledge at the back" },
  { id: "bar", label: "Bar cabinet: glass doors over two drawers" },
  { id: "box", label: "A plain box: just its outline and sizes" },
  { id: "none", label: "No drawing" },
];

// the query a piece's page reads its picks from: ?size=&color=&<option>=&qty=
const RESERVED = new Set(["size", "color", "qty", "new", "item"]);

export const slugify = (text, most = LIMITS.slug) =>
  String(text ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, most)
    .replace(/-+$/g, "");

// a photo's or a material's address: the site's own, or one he added
const SRC = /^\/(images\/shop\/[a-z0-9-]+(\/[a-z0-9-]+)?\.(jpg|jpeg|png|webp)|media\/[a-f0-9]{24}\.jpg)$/;
export const goodSrc = (src) => typeof src === "string" && SRC.test(src);
const HEX = /^#[0-9a-f]{6}$/i;

const text = (v, most) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, most + 40) : "");
const line = (v, most) => text(v, most).replace(/\s+/g, " ");
const num = (v) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);
const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
export const dollars = money;

// an id made from a name, not one of `taken`
export function idFrom(name, taken, fallback = "x") {
  const base = slugify(name, 32) || fallback;
  let id = RESERVED.has(base) ? `${base}-2` : base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}

const rid = (p) => `${p}${Math.random().toString(36).slice(2, 9)}`;

// what the editor gives a size, a color or a choice it adds, until it's
// saved: then it's named from what he called it (lib/shop checkShop)
export const tempId = () => rid("tmp-");
const ID = /^[a-z0-9-]{1,40}$/;
const keepId = (given, taken) => typeof given === "string" && ID.test(given) && !given.startsWith("tmp-") && !taken.has(given);

// A blank piece, for "Add a piece"
export function newItem(taken = []) {
  let id;
  do id = rid("i");
  while (taken.includes(id));
  return {
    id,
    slug: "",
    name: "",
    plural: "",
    category: "",
    line: "",
    about: "",
    details: [],
    note: "",
    photos: [],
    sizes: [{ id: tempId(), name: "", w: "", d: "", h: "", price: "" }],
    size: "",
    colors: [],
    color: "",
    options: [],
    drawing: "box",
    projects: [],
    shown: false,
  };
}

// ── the check ───────────────────────────────────────────────────────────────

// The catalog as it may be saved: { shop, errors }. Errors are keyed
// "<item>.<field>", "<item>.sizes.<n>.<field>", "<item>.colors.<n>.<field>",
// "<item>.options.<n>.choices.<m>.<field>", "categories.<n>", or "list".
// Ids that are missing are made (from the names, so the page's address
// reads well: ?size=22&color=walnut&doors=shaker) and kept from then on.
// `raw` is whatever came in (the editor, a saved version): nothing in it is
// trusted. `projects`, if given, the ids of the projects a piece may point to
// (the website's projects: its "Similar things we've built").
export function checkShop(raw, { projects = null } = {}) {
  const errors = {};
  const err = (k, m) => {
    if (!errors[k]) errors[k] = m;
  };
  const r = raw && typeof raw === "object" ? raw : {};

  // the kinds of furniture, for the shop's filter
  const categories = [];
  const catIds = new Set();
  const rawCats = Array.isArray(r.categories) ? r.categories : [];
  if (rawCats.length > LIMITS.categories) err("categories", `At most ${LIMITS.categories} kinds.`);
  rawCats.slice(0, LIMITS.categories).forEach((c, n) => {
    const name = line(c?.name, LIMITS.category);
    if (!name) return err(`categories.${n}`, "Give it a name, or remove it.");
    if (name.length > LIMITS.category) err(`categories.${n}`, `At most ${LIMITS.category} characters.`);
    let id = typeof c?.id === "string" && /^[a-z0-9-]{1,40}$/.test(c.id) && !catIds.has(c.id) ? c.id : idFrom(name, catIds, "kind");
    catIds.add(id);
    categories.push({ id, name: name.slice(0, LIMITS.category) });
  });

  const items = [];
  const rawItems = Array.isArray(r.items) ? r.items : [];
  if (rawItems.length > LIMITS.items) err("list", `At most ${LIMITS.items} pieces.`);
  const ids = new Set();
  const slugs = new Map();
  for (const it of rawItems.slice(0, LIMITS.items)) {
    if (!it || typeof it !== "object") continue;
    let id = typeof it.id === "string" && /^[a-z0-9-]{1,40}$/i.test(it.id) && !ids.has(it.id) ? it.id : rid("i");
    ids.add(id);
    const E = (f, m) => err(`${id}.${f}`, m);

    const name = line(it.name, LIMITS.name);
    if (!name) E("name", "Give it a name.");
    else if (name.length > LIMITS.name) E("name", `At most ${LIMITS.name} characters.`);
    const plural = line(it.plural, LIMITS.plural);
    if (plural.length > LIMITS.plural) E("plural", `At most ${LIMITS.plural} characters.`);
    const slug = slugify(it.slug || name);
    if (!slug) E("slug", "Its address needs letters or numbers.");
    else if (slugs.has(slug)) E("slug", `"${slugs.get(slug)}" has this address already.`);
    else slugs.set(slug, name);
    const category = catIds.has(it.category) ? it.category : "";
    const ln = line(it.line, LIMITS.line);
    if (ln.length > LIMITS.line) E("line", `At most ${LIMITS.line} characters.`);
    const about = text(it.about, LIMITS.about);
    if (about.length > LIMITS.about) E("about", `At most ${LIMITS.about} characters.`);
    const note = line(it.note, LIMITS.note);
    if (note.length > LIMITS.note) E("note", `At most ${LIMITS.note} characters.`);
    const rawDetails = Array.isArray(it.details) ? it.details : typeof it.details === "string" ? it.details.split("\n") : [];
    const details = rawDetails.map((d) => line(d, LIMITS.detail)).filter(Boolean);
    if (details.length > LIMITS.details) E("details", `At most ${LIMITS.details}, one per line.`);
    else if (details.some((d) => d.length > LIMITS.detail)) E("details", `Each at most ${LIMITS.detail} characters.`);

    // sizes, each with its price
    const sizes = [];
    const sizeIds = new Set();
    const sizeMap = new Map();
    const rawSizes = Array.isArray(it.sizes) ? it.sizes : [];
    if (!rawSizes.length) E("sizes", "Add at least one size, with its price.");
    if (rawSizes.length > LIMITS.sizes) E("sizes", `At most ${LIMITS.sizes} sizes.`);
    rawSizes.slice(0, LIMITS.sizes).forEach((s, n) => {
      const S = (f, m) => err(`${id}.sizes.${n}.${f}`, m);
      const dim = {};
      for (const k of ["w", "d", "h"]) {
        const v = num(s?.[k]);
        if (!Number.isFinite(v) || v <= 0 || v > LIMITS.inches) S(k, `From 1 to ${LIMITS.inches} in.`);
        dim[k] = Number.isFinite(v) ? Math.round(v * 8) / 8 : 0;
      }
      const price = num(s?.price);
      if (!Number.isFinite(price) || price < 1 || price > LIMITS.price) S("price", `A price from $1 to ${money(LIMITS.price)}.`);
      const sname = line(s?.name, LIMITS.sizeName);
      if (sname.length > LIMITS.sizeName) S("name", `At most ${LIMITS.sizeName} characters.`);
      const sid = keepId(s?.id, sizeIds) ? s.id : idFrom(sname || String(dim.w), sizeIds, "size");
      sizeIds.add(sid);
      if (typeof s?.id === "string") sizeMap.set(s.id, sid);
      sizes.push({ id: sid, name: sname.slice(0, LIMITS.sizeName), ...dim, price: Number.isFinite(price) ? Math.round(price) : 0 });
    });

    // colors: a color, or a photo of the material
    const colors = [];
    const colorIds = new Set();
    const colorMap = new Map();
    const rawColors = Array.isArray(it.colors) ? it.colors : [];
    if (rawColors.length > LIMITS.colors) E("colors", `At most ${LIMITS.colors} colors.`);
    rawColors.slice(0, LIMITS.colors).forEach((c, n) => {
      const K = (f, m) => err(`${id}.colors.${n}.${f}`, m);
      const cname = line(c?.name, LIMITS.colorName);
      if (!cname) K("name", "Give it a name.");
      else if (cname.length > LIMITS.colorName) K("name", `At most ${LIMITS.colorName} characters.`);
      const src = goodSrc(c?.src) ? c.src : null;
      const hex = typeof c?.hex === "string" && HEX.test(c.hex) ? c.hex.toLowerCase() : null;
      if (!src && !hex) K("swatch", "Pick its color or add a photo of the material.");
      const cnote = line(c?.note, LIMITS.colorNote);
      if (cnote.length > LIMITS.colorNote) K("note", `At most ${LIMITS.colorNote} characters.`);
      const extra = checkExtra(c, (m) => K("extra", m));
      const cid = keepId(c?.id, colorIds) ? c.id : idFrom(cname, colorIds, "color");
      colorIds.add(cid);
      if (typeof c?.id === "string") colorMap.set(c.id, cid);
      colors.push({ id: cid, name: cname.slice(0, LIMITS.colorName), hex: src ? null : hex, src, note: cnote.slice(0, LIMITS.colorNote), ...extra });
    });

    // more choices: doors, a top, legs…
    const options = [];
    const groupIds = new Set();
    const optionMap = []; // [{ from, to, choices: Map }]
    const rawOptions = Array.isArray(it.options) ? it.options : [];
    if (rawOptions.length > LIMITS.options) E("options", `At most ${LIMITS.options} choices.`);
    rawOptions.slice(0, LIMITS.options).forEach((g, n) => {
      const G = (f, m) => err(`${id}.options.${n}.${f}`, m);
      const gname = line(g?.name, LIMITS.optionName);
      if (!gname) G("name", "Name the choice (e.g. Doors).");
      else if (gname.length > LIMITS.optionName) G("name", `At most ${LIMITS.optionName} characters.`);
      const choices = [];
      const cids = new Set();
      const choiceMap = new Map();
      const rawChoices = Array.isArray(g?.choices) ? g.choices : [];
      if (rawChoices.length < 2) G("choices", "Give it two ways at least.");
      if (rawChoices.length > LIMITS.choices) G("choices", `At most ${LIMITS.choices} ways.`);
      rawChoices.slice(0, LIMITS.choices).forEach((c, m) => {
        const C = (f, msg) => err(`${id}.options.${n}.choices.${m}.${f}`, msg);
        const cname = line(c?.name, LIMITS.choiceName);
        if (!cname) C("name", "Give it a name.");
        else if (cname.length > LIMITS.choiceName) C("name", `At most ${LIMITS.choiceName} characters.`);
        const extra = checkExtra(c, (msg) => C("extra", msg));
        const cid = keepId(c?.id, cids) ? c.id : idFrom(cname, cids, "way");
        cids.add(cid);
        if (typeof c?.id === "string") choiceMap.set(c.id, cid);
        choices.push({ id: cid, name: cname.slice(0, LIMITS.choiceName), ...extra });
      });
      const gid = keepId(g?.id, groupIds) && !RESERVED.has(g.id) ? g.id : idFrom(gname, groupIds, "choice");
      groupIds.add(gid);
      optionMap.push({ from: typeof g?.id === "string" ? g.id : null, to: gid, choices: choiceMap });
      const p = choiceMap.get(g?.pick);
      const pick = choices.some((c) => c.id === p) ? p : choices[0]?.id ?? "";
      options.push({ id: gid, name: gname.slice(0, LIMITS.optionName), choices, pick });
    });

    // photos, each maybe showing one color and some choices
    const photos = [];
    const rawPhotos = Array.isArray(it.photos) ? it.photos : [];
    if (rawPhotos.length > LIMITS.photos) E("photos", `At most ${LIMITS.photos} photos.`);
    rawPhotos.slice(0, LIMITS.photos).forEach((ph, n) => {
      if (!goodSrc(ph?.src)) return E("photos", "A photo couldn't be read: remove it and add it again.");
      const alt = line(ph.alt, LIMITS.alt);
      if (!alt) err(`${id}.photos.${n}.alt`, "Say what it shows.");
      else if (alt.length > LIMITS.alt) err(`${id}.photos.${n}.alt`, `At most ${LIMITS.alt} characters.`);
      const w = Math.round(num(ph.w));
      const h = Math.round(num(ph.h));
      const color = colorMap.get(ph.color) ?? null;
      const choices = {};
      for (const m of optionMap) {
        const c = m.from != null ? m.choices.get(ph.choices?.[m.from]) : null;
        if (c) choices[m.to] = c;
      }
      // `sample`: made with an image model for the demo (lib/shop/defaults), shown marked and gone at launch (lib/shop);
      // `studio`: on the shop's gray, so a piece's page can stand it in the middle of more of it (Shop/ItemGallery)
      photos.push({ src: ph.src, w: w > 0 ? w : 1600, h: h > 0 ? h : 1200, alt: alt.slice(0, LIMITS.alt), color, choices, ...(ph.sample === true ? { sample: true } : {}), ...(ph.studio === true ? { studio: true } : {}) });
    });

    const shown = it.shown !== false;
    const drawing = DRAWINGS.some((d) => d.id === it.drawing) ? it.drawing : "box";
    // with no photo yet, its drawing stands in for one (on the shop's gray)
    if (shown && !photos.length && drawing === "none") E("photos", "Add a photo or pick a drawing, or switch off \u201cShown in the shop\u201d.");

    let pj = Array.isArray(it.projects) ? it.projects.filter((s) => typeof s === "string" && /^[a-z0-9-]{1,80}$/.test(s)) : [];
    pj = [...new Set(pj)];
    if (projects) pj = pj.filter((s) => projects.includes(s));
    if (pj.length > LIMITS.projects) E("projects", `At most ${LIMITS.projects} projects.`);

    items.push({
      id,
      slug,
      name: name.slice(0, LIMITS.name),
      plural: plural.slice(0, LIMITS.plural),
      category,
      line: ln.slice(0, LIMITS.line),
      about: about.slice(0, LIMITS.about),
      details: details.slice(0, LIMITS.details).map((d) => d.slice(0, LIMITS.detail)),
      note: note.slice(0, LIMITS.note),
      photos,
      sizes,
      size: sizeMap.get(it.size) ?? sizes[0]?.id ?? "",
      colors,
      color: colorMap.get(it.color) ?? colors[0]?.id ?? "",
      options,
      drawing,
      projects: pj.slice(0, LIMITS.projects),
      shown,
    });
  }
  return { shop: { categories, items }, errors };
}

// what a color or a choice adds: { extra, unit } (dollars or percent)
function checkExtra(o, bad) {
  const unit = o?.unit === "usd" ? "usd" : "pct";
  const raw = o?.extra;
  const v = raw === "" || raw == null ? 0 : num(raw);
  const most = unit === "usd" ? LIMITS.usd : LIMITS.pct;
  if (!Number.isFinite(v) || v < 0 || v > most) {
    bad(unit === "usd" ? `From $0 to ${money(most)}.` : `From 0 to ${most}%.`);
    return { extra: 0, unit };
  }
  return { extra: unit === "usd" ? Math.round(v) : Math.round(v * 10) / 10, unit };
}

// ── prices ──────────────────────────────────────────────────────────────────

// what's picked, made whole: { size, color, choices: { group: choice } }
export function pickOf(item, given = {}) {
  const get = typeof given.get === "function" ? (k) => given.get(k) : (k) => given[k] ?? given.choices?.[k];
  const size = item.sizes.find((s) => s.id === String(get("size") ?? ""))?.id ?? item.size;
  const color = item.colors.find((c) => c.id === get("color"))?.id ?? item.color;
  const choices = {};
  for (const g of item.options) choices[g.id] = g.choices.find((c) => c.id === get(g.id))?.id ?? g.pick;
  return { size, color, choices };
}

// the price of one as picked (whole dollars; to $10 once a percent is in
// it), or null if the pick isn't one of its own
export function priceOf(item, pick) {
  const size = item?.sizes.find((s) => s.id === pick?.size);
  if (!size || !(size.price > 0)) return null;
  let k = 1;
  let usd = 0;
  const add = (o) => {
    if (!o?.extra) return;
    if (o.unit === "usd") usd += o.extra;
    else k *= 1 + o.extra / 100;
  };
  if (item.colors.length) {
    const c = item.colors.find((x) => x.id === pick.color);
    if (!c) return null;
    add(c);
  }
  for (const g of item.options) {
    const c = g.choices.find((x) => x.id === pick.choices?.[g.id]);
    if (!c) return null;
    add(c);
  }
  const base = k === 1 ? size.price : Math.round((size.price * k) / 10) * 10;
  return base + usd;
}

// every way it can be picked (sizes × colors × choices), for its range
function* picks(item) {
  const groups = item.options;
  const colors = item.colors.length ? item.colors.map((c) => c.id) : [""];
  function* walk(i, choices) {
    if (i === groups.length) {
      yield choices;
      return;
    }
    for (const c of groups[i].choices) yield* walk(i + 1, { ...choices, [groups[i].id]: c.id });
  }
  for (const s of item.sizes) for (const color of colors) for (const choices of walk(0, {})) yield { size: s.id, color, choices };
}

// its lowest and highest price: { low, high, count }
export function rangeOf(item) {
  let low = null;
  let high = null;
  let count = 0;
  for (const p of picks(item)) {
    const v = priceOf(item, p);
    if (v == null) continue;
    count++;
    if (low == null || v < low) low = v;
    if (high == null || v > high) high = v;
  }
  return { low, high, count };
}
export const fromPrice = (item) => rangeOf(item).low;

// what changing one thing would do to the price: +$170, −$80, or 0
export function deltaOf(item, pick, change) {
  const now = priceOf(item, pick);
  const then = priceOf(item, { ...pick, ...change, choices: { ...pick.choices, ...(change.choices ?? {}) } });
  return now == null || then == null ? null : then - now;
}
export const signed = (n) => (n > 0 ? `+${money(n)}` : n < 0 ? `\u2212${money(-n)}` : "");

// the picks as an address's query (?size=22&color=walnut&doors=shaker&qty=2)
export function queryOf(item, pick, qty = 1) {
  const q = new URLSearchParams();
  q.set("size", pick.size);
  if (item.colors.length) q.set("color", pick.color);
  for (const g of item.options) q.set(g.id, pick.choices[g.id]);
  if (qty > 1) q.set("qty", String(qty));
  return q.toString();
}

// ── words for what's picked ─────────────────────────────────────────────────

export const sizeOf = (item, pick) => item.sizes.find((s) => s.id === pick.size) ?? item.sizes[0] ?? null;
export const colorOf = (item, pick) => item.colors.find((c) => c.id === pick.color) ?? null;
export const dims = (s) => `${fmt(s.w)} W \u00d7 ${fmt(s.d)} D \u00d7 ${fmt(s.h)} H\u00a0in`;
export const dimsShort = (s) => `${fmt(s.w)} \u00d7 ${fmt(s.d)} \u00d7 ${fmt(s.h)}\u00a0in`;
export const sizeLabel = (s) => s.name || `${fmt(s.w)}\u00a0in`;
export function fmt(n) {
  const whole = Math.floor(n);
  const eighths = Math.round((n - whole) * 8);
  if (!eighths) return String(whole);
  const F = { 1: "\u215b", 2: "\u00bc", 3: "\u215c", 4: "\u00bd", 5: "\u215d", 6: "\u00be", 7: "\u215e" };
  return `${whole || ""}${F[eighths]}`;
}

// what's picked in words: ["Walnut", "Doors: Shaker"]
export function pickWords(item, pick) {
  const out = [];
  const c = colorOf(item, pick);
  if (c) out.push(c.name);
  for (const g of item.options) {
    const ch = g.choices.find((x) => x.id === pick.choices[g.id]);
    if (ch) out.push(`${g.name}: ${ch.name}`);
  }
  return out;
}

// "18, 22 or 26 in wide" (named sizes by their names)
export function widths(item) {
  const named = item.sizes.some((s) => s.name);
  const list = named ? item.sizes.map(sizeLabel) : [...new Set(item.sizes.map((s) => fmt(s.w)))];
  if (list.length === 1) return named ? list[0] : `${list[0]}\u00a0in wide`;
  const words = `${list.slice(0, -1).join(", ")} or ${list.at(-1)}`;
  return named ? words : `${words}\u00a0in wide`;
}

export const pluralOf = (item) => item.plural || plural(item.name);
// a bench → benches, a shelf unit → shelf units, a vanity → vanities
const plural = (w) => (/(s|x|z|ch|sh)$/i.test(w) ? `${w}es` : /[^aeiou]y$/i.test(w) ? `${w.slice(0, -1)}ies` : `${w}s`);

// ── photos ──────────────────────────────────────────────────────────────────

// does a photo show what's picked (its color and choices, where it says)?
export const fitsPick = (ph, pick) => (!ph.color || ph.color === pick.color) && Object.entries(ph.choices ?? {}).every(([g, c]) => !c || pick.choices?.[g] === c);

// the photos for what's picked: those showing it first (the more they show
// of it, the sooner); then, standing in for the shots that color hasn't
// got, those of the piece in its own color (its first one left out when
// the pick has its own: the same view twice), each to be marked "Shown in
// walnut" (12-23, the shop's photos: one view in every color, the rest in
// the piece's own). If nothing fits, all of them.
export function photosFor(item, pick) {
  const score = (ph) => (ph.color ? 1 : 0) + Object.values(ph.choices ?? {}).filter(Boolean).length;
  const list = item.photos.filter((ph) => fitsPick(ph, pick));
  if (!list.length) return item.photos;
  const own = list.map((ph, i) => ({ ph, i, s: score(ph) })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.ph);
  if (pick.color === item.color) return own;
  const home = item.photos.filter((ph) => ph.color === item.color && !list.includes(ph));
  return [...own, ...(own.some((ph) => ph.color) ? home.slice(1) : home)];
}

// the card's two: its first photo as it opens, and its next one (another
// view of it) for the pointer; `color` a swatch picked on the card
export function cardPhotos(item, color = null) {
  const pick = { ...pickOf(item), ...(color ? { color } : {}) };
  const own = photosFor(item, pick).filter((ph) => fitsPick(ph, pick));
  const cover = own[0] ?? photosFor(item, pick)[0] ?? null;
  const hover = own[1] ?? null;
  return { cover, hover: hover && hover !== cover ? hover : null };
}

// a piece as customers may see it (all of it is theirs to see): photos, or
// its drawing standing in for them until there are
export const shownItems = (shop) => shop.items.filter((i) => i.shown && (i.photos.length || i.drawing !== "none") && i.sizes.length);
export const itemBySlug = (shop, slug) => shop.items.find((i) => i.slug === slug) ?? null;

// the door style a pick has, if it's one the drawing knows; none, and the
// drawing opens the piece its own way (PieceDrawing MODEL_STYLE)
export function doorStyleOf(item, pick) {
  for (const id of Object.values(pick.choices ?? {})) if (id === "slab" || id === "shaker" || id === "gola") return id;
  return null;
}
