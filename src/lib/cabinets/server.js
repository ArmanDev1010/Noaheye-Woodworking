// The cabinets as the server hands them out (12-25): each with its price table
// (final prices, never the supplier's base) and the lowest it comes to. Server
// only: it reads lib/cabinets/price-table.
import { CABINETS, cabinetById, cabinetBySlug, kindOf } from "./catalog";
import { lowestOf, tableOf } from "./price-table";

export const withTable = (cab) => {
  if (!cab) return null;
  const table = tableOf(cab.id);
  return table ? { ...cab, table, low: lowestOf(table) } : null;
};

// what is shown: a cabinet with no price list can't be ordered
export const shownCabinets = () => CABINETS.map(withTable).filter(Boolean);
export const shownCabinetBySlug = (slug) => withTable(cabinetBySlug(slug));
export const shownCabinetById = (id) => withTable(cabinetById(id));

// the highest price in a table, for the page's schema
export function highestOf(table) {
  let high = 0;
  for (const surface of Object.values(table.prices)) for (const hw of Object.values(surface)) for (const p of hw) if (Number.isFinite(p) && p > high) high = p;
  return high || null;
}
export { kindOf };
