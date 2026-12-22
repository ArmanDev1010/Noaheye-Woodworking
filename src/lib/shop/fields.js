import { SHOP_FINISHES, SHOP_PIECES, SHOP_STYLES, pieceOf, sizeOf } from "@/data/shop";

// The shop's prices (data/shop has the pieces): a price for each piece in
// each of its sizes, in painted white with flat doors, and what a finish or
// a door style adds to it, in percent. They're the prices customers see, so
// unlike the planner's rates (lib/pricing) they may reach the browser: the
// piece's page works the price out as they pick, and the server works it
// out again from the same list when they order. Our starting prices below
// (12-22, our estimates, marked as such to Tigran) until he saves his own
// at /admin/shop. Safe in the browser.

export const DEFAULT_SHOP = {
  pieces: {
    nightstand: { on: true, prices: { 18: 750, 22: 850, 26: 950 } },
    dresser: { on: true, prices: { 48: 2400, 60: 2900, 72: 3300 } },
    desk: { on: true, prices: { 48: 1500, 60: 1800, 72: 2500 } },
    vanity: { on: true, prices: { 30: 1400, 36: 1600, 48: 2100, 60: 2600 } },
    "media-console": { on: true, prices: { 60: 1900, 72: 2200, 84: 2500, 96: 2800 } },
  },
  finishes: { white: 0, color: 5, oak: 12, walnut: 20 },
  styles: { slab: 0, shaker: 8, gola: 10 },
};

export const PRICE_MAX = 50000;
export const PCT_MAX = 200;
export const QTY_MAX = 6;

const num = (v) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);

// a saved (or typed) list made whole and checked: { shop, errors } with
// errors keyed "<piece>.<width>", "finish.<slug>", "style.<slug>"; what's
// missing or wrong comes from `base`
export function checkShop(raw, base = DEFAULT_SHOP) {
  const errors = {};
  const shop = { pieces: {}, finishes: {}, styles: {} };
  const r = raw && typeof raw === "object" ? raw : {};
  for (const p of SHOP_PIECES) {
    const given = r.pieces?.[p.slug] ?? {};
    const fallback = base.pieces?.[p.slug] ?? DEFAULT_SHOP.pieces[p.slug];
    const prices = {};
    for (const s of p.sizes) {
      const v = num(given.prices?.[s.w] ?? fallback.prices[s.w]);
      if (!Number.isFinite(v) || v < 1 || v > PRICE_MAX) {
        errors[`${p.slug}.${s.w}`] = `A price from $1 to $${PRICE_MAX.toLocaleString("en-US")}.`;
        prices[s.w] = fallback.prices[s.w];
      } else prices[s.w] = Math.round(v);
    }
    shop.pieces[p.slug] = { on: typeof given.on === "boolean" ? given.on : fallback.on !== false, prices };
  }
  for (const [key, list] of [
    ["finishes", SHOP_FINISHES],
    ["styles", SHOP_STYLES],
  ]) {
    for (const o of list) {
      const v = num(r[key]?.[o.slug] ?? base[key]?.[o.slug] ?? DEFAULT_SHOP[key][o.slug]);
      if (!Number.isFinite(v) || v < 0 || v > PCT_MAX) {
        errors[`${key === "finishes" ? "finish" : "style"}.${o.slug}`] = `From 0 to ${PCT_MAX}%.`;
        shop[key][o.slug] = base[key]?.[o.slug] ?? DEFAULT_SHOP[key][o.slug];
      } else shop[key][o.slug] = Math.round(v * 10) / 10;
    }
  }
  return { shop, errors };
}

// the price of one, rounded to $10, or null if it isn't offered
export function priceOf(shop, slug, w, finish, style) {
  const piece = pieceOf(slug);
  const entry = shop?.pieces?.[slug];
  if (!piece || !entry || entry.on === false || !sizeOf(piece, w)) return null;
  const base = entry.prices[w];
  const f = shop.finishes?.[finish];
  const s = shop.styles?.[style];
  if (!Number.isFinite(base) || !Number.isFinite(f) || !Number.isFinite(s)) return null;
  return Math.round((base * (1 + f / 100) * (1 + s / 100)) / 10) * 10;
}

// its lowest price: the smallest size in painted white with flat doors (or
// whatever is cheapest, if he's priced it otherwise)
export function fromPrice(shop, slug) {
  const piece = pieceOf(slug);
  if (!piece) return null;
  let low = null;
  for (const sz of piece.sizes)
    for (const f of SHOP_FINISHES)
      for (const st of SHOP_STYLES) {
        const p = priceOf(shop, slug, sz.w, f.slug, st.slug);
        if (p != null && (low == null || p < low)) low = p;
      }
  return low;
}

export const dollars = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
