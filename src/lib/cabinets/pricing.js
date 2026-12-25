// What a cabinet costs as it's picked, and how a pick is kept in an address
// and in the bag (12-25). Safe in the browser: it works from a price table the
// server made (lib/cabinets/price-table: the final prices only, never the
// base they were worked out from) and the server uses the very same functions
// to price an order again.
//
//   table = { bands: [{ w: [24, 27], h: [30, 36], d: [24, 30] }, …],
//             prices: { "TEXTURE": { HAFELE: [per band…], BLUM: […] }, "TEXTURE SEQ": …, "SM": … } }
//
// The price depends on the size band, the surface the panel has ("TEXTURE" or
// the super-matt "SM", from the panel), whether the grain is matched across
// the fronts ("SEQ") and the hardware. Not on which color within a surface.

import { HARDWARE, hardwareById } from "./catalog";
import { DEFAULT_PANEL, INTERIORS, interiorById, panelById } from "./panels";

export const QTY_MAX = 6;
const eighth = (n) => Math.round(n * 8) / 8;
export const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));

// "30½": inches the way a cabinetmaker says them
const FRACTIONS = { 0.125: "⅛", 0.25: "¼", 0.375: "⅜", 0.5: "½", 0.625: "⅝", 0.75: "¾", 0.875: "⅞" };
export function inch(n) {
  const v = eighth(n);
  const whole = Math.floor(v);
  const frac = v - whole;
  const f = FRACTIONS[frac];
  if (!frac) return `${whole}`;
  return whole ? `${whole}${f}` : f;
}
export const inches = (n) => `${inch(n)}″`;

// Which band a size falls in. A size on the edge between two bands (27 between
// 24–27 and 27–30) belongs to the lower one: the customer is never charged for
// a band they don't need.
export function bandOf(table, { w, h, d }) {
  const mins = { w: Math.min(...table.bands.map((b) => b.w[0])), h: Math.min(...table.bands.map((b) => (b.h ? b.h[0] : Infinity))), d: Math.min(...table.bands.map((b) => (b.d ? b.d[0] : Infinity))) };
  const within = (v, range, min) => !range || ((v > range[0] || (v === range[0] && range[0] === min)) && v <= range[1]);
  return table.bands.findIndex((b) => within(w, b.w, mins.w) && within(h, b.h, mins.h) && within(d, b.d, mins.d));
}

// the surface a pick is priced as
export const surfaceOf = (panel, matched) => `${panel?.facing === "SM" ? "SM" : "TEXTURE"}${matched && panel?.grain !== "none" ? " SEQ" : ""}`;

// { price, band } for one cabinet, or null where it isn't made (a size outside
// its bands)
export function priceOf(table, cfg) {
  const band = bandOf(table, cfg);
  if (band < 0) return null;
  const panel = panelById(cfg.panel);
  const row = table.prices[surfaceOf(panel, cfg.matched)]?.[cfg.hardware.toUpperCase()];
  const price = row?.[band];
  return Number.isFinite(price) ? { price, band } : null;
}

// ── a pick in an address ────────────────────────────────────────────────────

export const defaultConfig = (cab) => ({
  w: cab.defaults.w,
  h: cab.defaults.h,
  d: cab.defaults.d,
  panel: DEFAULT_PANEL,
  grain: "vertical",
  matched: false,
  inside: INTERIORS[0].id,
  hardware: HARDWARE[1].id,
});

// What an address (or a saved line) says, made safe: a number in its range, a
// panel that exists, a way for the grain that the panel has. Anything else is
// the default.
export function configFrom(cab, query) {
  const q = query instanceof URLSearchParams ? query : new URLSearchParams(query ?? "");
  const base = defaultConfig(cab);
  const num = (k, range, dflt) => {
    const v = Number(q.get(k));
    return q.get(k) != null && q.get(k) !== "" && Number.isFinite(v) ? clamp(eighth(v), range) : dflt;
  };
  const panel = panelById(q.get("panel")) ? q.get("panel") : base.panel;
  const grainful = panelById(panel)?.grain !== "none";
  return {
    w: num("w", cab.limits.w, base.w),
    h: num("h", cab.limits.h, base.h),
    d: num("d", cab.limits.d, base.d),
    panel,
    grain: q.get("grain") === "horizontal" ? "horizontal" : "vertical",
    matched: grainful && q.get("match") === "1",
    inside: interiorById(q.get("inside")).id,
    hardware: hardwareById(q.get("hw")).id,
  };
}

export function queryOf(cfg, qty = 1) {
  const q = new URLSearchParams();
  q.set("w", String(cfg.w));
  q.set("h", String(cfg.h));
  q.set("d", String(cfg.d));
  q.set("panel", cfg.panel);
  if (cfg.grain === "horizontal") q.set("grain", "horizontal");
  if (cfg.matched) q.set("match", "1");
  q.set("inside", cfg.inside);
  q.set("hw", cfg.hardware);
  if (qty > 1) q.set("qty", String(qty));
  return q.toString();
}

export const dollars = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
export const signed = (n) => `${n < 0 ? "−" : "+"}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;

// what an order needs to say about one cabinet, so it can be placed: every
// choice by name, and the exact size
export function describe(cab, cfg) {
  const panel = panelById(cfg.panel);
  return {
    cabinet: cab.name,
    size: `${inches(cfg.w)} wide × ${inches(cfg.h)} high (box) × ${inches(cfg.d)} deep, on ${cab.legs}″ legs`,
    panel: panel ? `${panel.name}${panel.code ? ` (${panel.code})` : ""}` : cfg.panel,
    grain: panel?.grain === "none" ? "No grain" : `${cfg.grain === "horizontal" ? "Horizontal" : "Vertical"} grain${cfg.matched ? ", matched across the fronts" : ""}`,
    inside: interiorById(cfg.inside).name,
    hardware: hardwareById(cfg.hardware).name,
  };
}

// a pick in a few words, for the bag and the wish list
export function wordsOf(cfg) {
  const panel = panelById(cfg.panel);
  return [
    panel ? `${panel.name}${panel.code ? ` ${panel.code}` : ""}` : null,
    panel && panel.grain !== "none" ? `${cfg.grain === "horizontal" ? "grain across" : "grain up and down"}${cfg.matched ? ", matched" : ""}` : null,
    `${interiorById(cfg.inside).name} inside`,
    hardwareById(cfg.hardware).name,
    `${inch(cfg.w)} × ${inch(cfg.h)} × ${inch(cfg.d)} in`,
  ].filter(Boolean);
}
