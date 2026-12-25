// The price tables of the cabinets, SERVER ONLY (never import this from a
// client component). Each cabinet's list comes from the supplier's price list
// for the same cabinet (panellis.json, made 12-25); what's returned is what
// the customer pays: that price plus Tigran's markup, to the dollar. The base
// numbers and the markup never leave the server.
//
// The markup is a placeholder until Tigran sends his own prices (the user,
// 12-25: "he said… whatever it was in that site… but 20% more"). It becomes a
// setting in /admin when he asks.

import panellis from "./panellis.json";

export const MARKUP = 0.2;

// which of the supplier's cabinets each of ours is made from
const SOURCE = {
  "base-2-door-1-drawer": "BASE CABINET 2 DOOR 1 DRAWER",
};

const cache = new Map();

export function tableOf(cabinetId) {
  if (cache.has(cabinetId)) return cache.get(cabinetId);
  const name = SOURCE[cabinetId];
  const src = name && panellis.find((p) => p.name === name);
  if (!src) return null;
  const prices = {};
  for (const [band, facing, hw, base] of src.rows) {
    if (facing.startsWith("HG")) continue; // no gloss panels in the shop
    ((prices[facing] ??= {})[hw] ??= [])[band] = Math.round(base * (1 + MARKUP));
  }
  const table = { bands: src.bands, prices };
  cache.set(cabinetId, table);
  return table;
}

// the cheapest a cabinet comes, for "From $…" on its card
export function lowestOf(table) {
  let low = Infinity;
  for (const hw of Object.values(table.prices.TEXTURE ?? {})) for (const p of hw) if (Number.isFinite(p) && p < low) low = p;
  return Number.isFinite(low) ? low : null;
}
